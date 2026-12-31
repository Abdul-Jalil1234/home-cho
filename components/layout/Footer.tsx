import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Container from "@/components/Container";
import Logo from "@/components/common/Logo";
import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { NAV } from "./Header";

export default function Footer() {
  const { company, businessHours, socialMedia } = contactConfig;
  return (
    <footer className="bg-white border-t mt-16">
      <Container className="py-10 grid gap-8 md:grid-cols-3 text-sm text-gray-600">
        <div className="space-y-3">
          <Logo variant="sm" />
          <p>{siteConfig.description}</p>
          <div className="flex gap-4 font-medium">
            {socialMedia.facebook && <a href={socialMedia.facebook} rel="noreferrer" target="_blank">Facebook</a>}
            {socialMedia.instagram && <a href={socialMedia.instagram} rel="noreferrer" target="_blank">Instagram</a>}
          </div>
        </div>
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Quick links</h2>
          <ul className="space-y-2">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-shop_light_green">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <ul className="space-y-2">
          <li className="flex gap-2"><MapPin className="w-4 h-4 text-shop_light_green" />{company.address}, {company.city}</li>
          <li className="flex gap-2"><Phone className="w-4 h-4 text-shop_light_green" /><a href={`tel:${company.phone.replace(/[^\d+]/g, "")}`}>{company.phone}</a></li>
          <li className="flex gap-2"><Mail className="w-4 h-4 text-shop_light_green" /><a href={`mailto:${company.email}`}>{company.email}</a></li>
          <li className="flex gap-2"><Clock className="w-4 h-4 text-shop_light_green" /><span>{businessHours.weekday}<br />{businessHours.weekend}</span></li>
        </ul>
      </Container>
      <p className="border-t py-5 text-center text-sm text-gray-600">© {new Date().getFullYear()} {siteConfig.displayName}. All rights reserved.</p>
    </footer>
  );
}
