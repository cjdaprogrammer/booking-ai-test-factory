import express from "express";
import { Pool } from "pg";
import path from "node:path";

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL || "postgres://booking:booking@localhost:5432/bookingdb" });
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch { res.status(503).json({ status: "error", database: "disconnected" }); }
});

app.get("/", (_req, res) => {
  const submitLabel = process.env.BOOKING_SUBMIT_LABEL || "Confirm booking";
  res.type("html").send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Northstar Travel | Book a trip</title>
<style>
body{font:16px Arial;background:#f3f6fb;margin:0;color:#17243a}main{max-width:620px;margin:55px auto;background:white;padding:32px;border-radius:14px;box-shadow:0 8px 28px #20305018}
h1{margin-top:0}label{display:block;margin:17px 0 6px;font-weight:600}input,select{box-sizing:border-box;width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:7px}
button{margin-top:24px;padding:13px 20px;background:#1456c0;color:white;border:0;border-radius:7px;font-weight:bold;cursor:pointer}
#result{margin-top:18px;padding:12px;border-radius:7px} .hint{color:#5d6b80}
</style></head><body><main><h1>Plan your next trip</h1><p class="hint">Northstar Travel demo booking portal</p>
<form id="booking-form">
<label for="fullName">Full name</label><input id="fullName" name="fullName" aria-label="Full name" required value="Taylor Morgan">
<label for="email">Email address</label><input id="email" name="email" type="email" required value="taylor@example.com">
<label for="destination">Destination</label><select id="destination" name="destination"><option value="Tokyo">Tokyo</option><option value="Singapore">Singapore</option><option value="Barcelona">Barcelona</option></select>
<label for="travelDate">Travel date</label><input id="travelDate" name="travelDate" type="date" required value="2027-06-15">
<label for="passengers">Passengers</label><input id="passengers" name="passengers" type="number" min="1" max="8" value="2" required>
<button type="submit">${submitLabel}</button></form><div id="result" role="status" aria-live="polite"></div>
<script>
document.querySelector('#booking-form').addEventListener('submit',async e=>{
 e.preventDefault(); const data=Object.fromEntries(new FormData(e.target).entries());
 const r=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const body=await r.json(); const box=document.querySelector('#result');
 if(r.ok){box.textContent='Booking confirmed. Reference: '+body.id;box.dataset.bookingId=body.id;box.dataset.status='success';}
 else{box.textContent=body.error||'Booking failed';box.dataset.status='error';}
});
</script></main></body></html>`);
});

app.post("/api/bookings", async (req, res) => {
  const { fullName, email, destination, travelDate, passengers } = req.body || {};
  const count = Number(passengers);
  if (!fullName || !email || !destination || !travelDate || !Number.isInteger(count) || count < 1 || count > 8) {
    return res.status(400).json({ error: "Invalid booking details" });
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const customer = await client.query(
      `INSERT INTO customers(full_name,email) VALUES($1,$2)
       ON CONFLICT(email) DO UPDATE SET full_name=EXCLUDED.full_name RETURNING id`,
      [fullName, email]
    );
    const booking = await client.query(
      `INSERT INTO bookings(customer_id,destination,travel_date,passengers,status)
       VALUES($1,$2,$3,$4,'CONFIRMED') RETURNING id,status`,
      [customer.rows[0].id, destination, travelDate, count]
    );
    await client.query("COMMIT");
    res.status(201).json({ id: booking.rows[0].id, status: booking.rows[0].status });
  } catch (e) {
    await client.query("ROLLBACK"); res.status(500).json({ error: "Unable to create booking" });
  } finally { client.release(); }
});

app.get("/api/bookings/:id", async (req, res) => {
  const result = await pool.query(
    `SELECT b.id,b.destination,b.travel_date,b.passengers,b.status,c.full_name,c.email
     FROM bookings b JOIN customers c ON c.id=b.customer_id WHERE b.id=$1`,
    [Number(req.params.id)]
  );
  if (!result.rowCount) return res.status(404).json({ error: "Booking not found" });
  res.json(result.rows[0]);
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Booking demo running at http://localhost:${port}`));