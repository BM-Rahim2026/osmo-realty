import type { Metadata } from "next";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return <section className="band prose"><h1>Privacy notice</h1>
    {!site.launched && <p className="note">Draft. Have this reviewed against UAE data protection rules before launch.</p>}
    <h2>What we collect</h2><p>When you send an enquiry we store your name, contact details, what you&rsquo;re looking for and your message, along with when you agreed to be contacted. To block spam, our website host also checks technical details from your browser and your IP address to tell people from automated programs.</p>
    <h2>Why we use it</h2><p>We use it to answer your enquiry, suggest suitable properties and follow up with you. Software, including AI tools, may help us organise enquiries and prepare replies.</p>
    <h2>Where it is kept</h2><p>Enquiries are stored with our database provider, Supabase, on servers in India. Our website is hosted by Vercel.</p>
    <h2>Your choices</h2><p>You can ask us to show, correct or delete your details, or to stop contacting you, at any time{site.contact.email ? <> by emailing <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></> : " using our contact form"}.</p>
  </section>;
}
