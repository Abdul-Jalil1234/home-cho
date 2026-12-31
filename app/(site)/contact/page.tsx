import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Container from "@/components/Container";
import { contactConfig } from "@/config/contact";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const { company, businessHours } = contactConfig;
  const cards = [
    { icon: MapPin, title: "Visit us", text: `${company.address}, ${company.city}`, href: `https://maps.google.com/?q=${encodeURIComponent(`${company.address}, ${company.city}`)}` },
    { icon: Phone, title: "Call us", text: company.phone, href: `tel:${company.phone.replace(/[^\d+]/g, "")}` },
    { icon: Mail, title: "Email us", text: company.email, href: `mailto:${company.email}` },
    { icon: Clock, title: "Opening hours", text: `${businessHours.weekday}. ${businessHours.weekend}` },
  ];
  return (
    <Container className="py-8 space-y-6">
      <h1 className="text-3xl font-bold text-shop_dark_green">Contact</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ icon: Icon, title, text, href }) => (
          <div key={title} className="rounded-xl border bg-white p-5 space-y-2">
            <Icon className="w-6 h-6 text-shop_light_green" />
            <h2 className="font-semibold">{title}</h2>
            {href ? <a href={href} className="text-light-color hover:text-shop_light_green">{text}</a> : <p className="text-light-color">{text}</p>}
          </div>
        ))}
      </div>
    </Container>
  );
}
