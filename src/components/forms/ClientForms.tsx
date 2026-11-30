"use client";

import { FormEvent, useCallback, useState } from "react";
import { login } from "@/services/authService";
import { createAppointment } from "@/services/appointmentService";
import { createCustomOrder } from "@/services/customOrderService";

export function AuthForm() {
  const [message, setMessage] = useState("");

  const onSubmit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      await login({ email, password });
      setMessage("Success. You can now access your dashboard.");
    } catch (err: any) {
      setMessage(err?.message || "Login failed.");
    }
  }, []);

  return (
    <form onSubmit={onSubmit} className="luxury-card space-y-4 p-6">
      <input className="w-full rounded-xl border p-3" name="email" type="email" placeholder="Email" required />
      <input className="w-full rounded-xl border p-3" name="password" type="password" placeholder="Password" required />
      <button className="btn-gold w-full" type="submit">
        Login
      </button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </form>
  );
}

export function AppointmentForm() {
  const [message, setMessage] = useState("");

  const onSubmit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    try {
      await createAppointment({
        name: String(formData.get("name")),
        email: String(formData.get("email")),
        phone: String(formData.get("phone")),
        date: String(formData.get("date")),
        time: String(formData.get("time")),
        mode: (formData.get("mode") as "showroom" | "video-call") || "showroom",
        notes: String(formData.get("notes") || ""),
      });
      setMessage("Appointment request submitted.");
    } catch (err: any) {
      setMessage(err?.message || "Unable to submit appointment.");
    }
  }, []);

  return (
    <form onSubmit={onSubmit} className="luxury-card grid gap-3 p-6">
      <input className="rounded-xl border p-3" name="name" placeholder="Full name" required />
      <input className="rounded-xl border p-3" name="email" type="email" placeholder="Email" required />
      <input className="rounded-xl border p-3" name="phone" placeholder="Phone" required />
      <input className="rounded-xl border p-3" name="date" type="date" required />
      <input className="rounded-xl border p-3" name="time" type="time" required />
      <select className="rounded-xl border p-3" name="mode" defaultValue="showroom">
        <option value="showroom">Showroom visit</option>
        <option value="video-call">Video call</option>
      </select>
      <textarea className="rounded-xl border p-3" name="notes" placeholder="Bridal notes / style preference" rows={4} />
      <button className="btn-gold" type="submit">Book Consultation</button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </form>
  );
}

export function CustomOrderForm() {
  const [message, setMessage] = useState("");

  const onSubmit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      await createCustomOrder(formData);
      setMessage("Custom order inquiry submitted.");
      form.reset();
    } catch (err: any) {
      setMessage(err?.message || "Submission failed.");
    }
  }, []);

  return (
    <form onSubmit={onSubmit} className="luxury-card grid gap-3 p-6">
      <input className="rounded-xl border p-3" name="customerName" placeholder="Customer name" required />
      <input className="rounded-xl border p-3" name="email" type="email" placeholder="Email" required />
      <input className="rounded-xl border p-3" name="phone" placeholder="Phone" required />
      <input className="rounded-xl border p-3" name="budget" type="number" placeholder="Budget (LKR)" required />
      <select className="rounded-xl border p-3" name="goldType" defaultValue="22K">
        <option value="22K">22K Gold</option>
        <option value="24K">24K Gold</option>
        <option value="Silver">Silver</option>
      </select>
      <textarea className="rounded-xl border p-3" name="description" rows={4} placeholder="Design details and bridal usage" required />
      <textarea className="rounded-xl border p-3" name="notes" rows={3} placeholder="Extra notes" />
      <input className="rounded-xl border p-3" name="image" type="file" accept="image/*" required />
      <button className="btn-gold" type="submit">Submit Custom Inquiry</button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </form>
  );
}
