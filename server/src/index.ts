import express, { type Request, type Response, type NextFunction } from "express";
import "dotenv/config";
import { pool } from "./db.js";
import { sessions } from "./session.js";
import bcrypt from "bcryptjs";
import helmet from "helmet";
import { alwaysBody, badRequest, limitLogin, unknownRoute } from "./protect.js";
export const app = express();
app.set("trust proxy", 1); // the host handles https and passes requests on to us
app.use(helmet()); // security headers
app.use(express.json(), alwaysBody);
app.use(sessions);

async function getOpenSlots(providerId: number, date: string){
  const avail = await pool.query(
    "SELECT start_time, end_time FROM availability WHERE provider_id = $1 AND day = EXTRACT(DOW FROM $2::date)",
    [providerId, date]
  );

  const booked = await pool.query(
    "SELECT to_char(start_time, 'HH24:MI') AS time FROM bookings WHERE provider_id = $1 AND start_time::date = $2::date AND status <> 'cancelled'",
    [providerId, date]
  );
  const provider = await pool.query(
    "SELECT visit_length FROM providers WHERE id = $1",
    [providerId]
  );
  
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const toTime = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

  const length = provider.rows[0].visit_length;
  const bookedTimes = booked.rows.map((r) => r.time);
  const slots: string[] = [];
  
  for (const a of avail.rows) {
    for (let m = toMin(a.start_time); m + length <= toMin(a.end_time); m += length) {
      const t = toTime(m);
      const slotTime = new Date(`${date}T${t}`)
      if (!bookedTimes.includes(t) && slotTime > new Date()) slots.push(t);
    }
  }
  return slots;
}
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, db: "not connected" });
  }
});
app.get("/api/providers", async (req, res) => {
  try {
    const { specialty } = req.query;
    if (typeof specialty === "string" && specialty.trim() !== "") {
      const result = await pool.query("SELECT * FROM providers WHERE specialty = $1",[specialty.trim()]);
      return res.json(result.rows);
    }
    
    const result = await pool.query("SELECT * FROM providers");
    return res.json(result.rows);
  } catch(err) {
    console.error(err)
    return res.status(500).json({error: "Internal server error"})
  }
});
app.get("/api/providers/:id", async (req, res) => {
  const id = Number(req.params.id)
if (!Number.isInteger(id)) {
  return res.status(400).json({ error: "Provider id must be a whole number" })
}
  const result = await pool.query("SELECT * FROM providers WHERE id = $1", [req.params.id]);
  
  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Provider not found" });
  }
  res.json(result.rows[0]);
});

app.get("/api/providers/:id/slots", async (req, res) => {
  
  const date = req.query.date;

  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "date must be YYYY-MM-DD" });
  }

  const provider = await pool.query(
    "SELECT visit_length FROM providers WHERE id = $1",
    [req.params.id]
  );
  
  if (provider.rows.length===0) {
    return res.status(404).json({ error: "Provider not found" });
  }
  const slots = await getOpenSlots(Number(req.params.id),date)
  res.json(slots);
});
app.post("/api/bookings",requireLogin, async (req, res)=>{
  const patient_id = req.session.userId
  const provider_id = req.body.provider_id
  const start_time = req.body.start_time
  const d = new Date(start_time)

  if (!Number.isInteger(patient_id) || !Number.isInteger(provider_id) || Number.isNaN(d.getTime())){
    return res.status(400).json({error: "Invalid provider id or start time"})
  }
  const[date, time] = start_time.split("T")
  const provider = await pool.query(
    "SELECT visit_length FROM providers WHERE id = $1",
    [provider_id]
  );
  if (provider.rows.length===0) {
    return res.status(404).json({ error: "Provider not found" });
  }
  const slots = await getOpenSlots(provider_id,date)
  if(!slots.includes(time)){
    return res.status(400).json({error:"That time isn't open. Please pick another."})
  }
  

  try{
    const result = await pool.query(
      "INSERT INTO BOOKINGS (patient_id, provider_id, start_time) VALUES ($1, $2, $3) RETURNING *",
      [patient_id, provider_id, start_time] 
    );
    return res.status(201).json({
      message: "Booked",
      booking: result.rows[0]
    });
  }
  catch (err:any) {
    if(err.code === "23505")
    {
      return res.status(409).json({ error: "That time was just taken. Please pick another." })
    }
      return res.status(500).json({error:"Internal server error"})
  }
});
app.get("/api/bookings/mine",requireLogin, async (req,res)=>{
  const patientId = req.session.userId
  const result = await pool.query(
      "SELECT bookings.id,bookings.provider_id, bookings.start_time, bookings.status, providers.name FROM bookings JOIN providers ON bookings.provider_id = providers.id WHERE bookings.patient_id = $1 ORDER BY bookings.start_time",
      [patientId]
    )
    return res.json(result.rows)
})
app.patch("/api/bookings/:id/cancel",requireLogin, async (req,res)=>{
  const id = Number(req.params.id)
  if(!Number.isInteger(id)){
    return res.status(400).json({error: "Booking id must be a whole number"})
  }
  const bookings = await pool.query(
    "SELECT bookings.id, bookings.status FROM bookings WHERE bookings.id = $1 AND bookings.patient_id = $2", [id, req.session.userId]
  )
  if(bookings.rows.length === 0){
    return res.status(404).json({error: "Booking not found"})
  }
  if(bookings.rows[0].status !== "booked"){
  return res.status(409).json({error: "Only booked visits can be cancelled"})
  }
    const result = await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *",
    [id]
  )
  return res.json(result.rows[0])
  
})
app.patch("/api/bookings/:id/reschedule",requireLogin, async(req,res)=>{
  const id = Number(req.params.id)
  const start_time = req.body.start_time
  const d = new Date(start_time)
  if(!Number.isInteger(id)||Number.isNaN(d.getTime())){
    return res.status(400).json({error:"Invalid booking id or start time"})
  }
  const result = await pool.query(
    "SELECT bookings.provider_id, bookings.status FROM bookings WHERE bookings.id = $1 AND bookings.patient_id = $2", [id,req.session.userId]
  )
  if(result.rows.length === 0){
    return res.status(404).json({error: "Booking not found"})
  }
  if(result.rows[0].status !== "booked"){
  return res.status(409).json({error: "Only booked visits can be moved"})
}
  const [nD, nT] = start_time.split("T")
  const slots = await getOpenSlots(result.rows[0].provider_id, nD)
  if(!slots.includes(nT)){
    return res.status(400).json({error: "That time isn't open. Please pick another."})
  }
  try{
  const moved = await pool.query("UPDATE bookings SET start_time = $1 WHERE id = $2 RETURNING *",
    [start_time,id]
  )
  return res.json(moved.rows[0])
}
catch(err:any){
  console.error(err)
    if(err.code==="23505"){
      return res.status(409).json({error: "That time was just taken. Please pick another."})
    }
    return res.status(500).json({error: "Internal server error"})
  

}
})
app.get("/api/schedule/today",requireStaff, async(req,res)=>{
  const result = await pool.query(
    `SELECT bookings.id, bookings.start_time, bookings.status, providers.name
    AS provider_name, users.name AS patient_name FROM bookings
    JOIN providers on bookings.provider_id = providers.id JOIN users on bookings.patient_id = users.id
    WHERE bookings.start_time::date = CURRENT_DATE
    AND bookings.status <> 'cancelled'
    ORDER BY bookings.start_time`
  )
  return res.json(result.rows)
})
app.patch("/api/bookings/:id/check-in",requireStaff, async(req,res)=>{
  const id = Number(req.params.id)
  if(!Number.isInteger(id)){
    return res.status(400).json({error: "Booking id must be a whole number"})
  }
  const result = await pool.query("SELECT bookings.id, bookings.status FROM bookings WHERE bookings.id = $1", [id])
  if (result.rows.length === 0){
    return res.status(404).json({error: "Booking not found"})
  }
  if(result.rows[0].status!== "booked"){
    return res.status(409).json({ error: "Only booked visits can be checked in" })
  }
  const updated = await pool.query("UPDATE bookings SET status = 'checked_in', checked_in_by = $2 WHERE bookings.id = $1 RETURNING *", [id,req.session.userId])
  return res.json(updated.rows[0])
})
app.post("/api/auth/login", limitLogin, async(req,res)=>{
  const {email,password} = req.body
  if(!email||!password|| typeof password !== "string"){
    return res.status(400).json({error: "Email and password are required"})
  }
  const result = await pool.query("SELECT id, name, role, password_hash FROM users WHERE email = $1",[email])
  if(result.rows.length===0){
    return res.status(401).json({error: "Wrong email or password"})
  }
  const user = result.rows[0]
  const match = await bcrypt.compare(password,user.password_hash)
  if(!match){
    return res.status(401).json({error: "Wrong email or password"})
  }
  req.session.userId = user.id
  req.session.role = user.role
  return res.json({id:user.id,name:user.name,role:user.role})
})
app.get("/api/auth/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in" })
  }
  return res.json({ userId: req.session.userId, role: req.session.role })
})
app.post("/api/auth/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err)
    res.clearCookie("connect.sid")
    res.json({ message: "Signed out" })
  })
})
function requireLogin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in" })
  }
  next()
}
function requireStaff(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in" })
  }
  if(req.session.role !== "staff"){
    return res.status(403).json({error: "Staff only"})

  }
  next()
}
app.use("/api", unknownRoute)
app.use(badRequest)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err)
  res.status(500).json({ error: "Something went wrong. Please try again." })
})
