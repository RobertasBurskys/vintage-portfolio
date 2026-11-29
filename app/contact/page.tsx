import { EnquiryForm } from "@/components/enquiry-form";
export const metadata = { title: "Enquiries" };
export default function Contact() { return <main className="page-shell contact-page"><div><p className="eyebrow">GET IN TOUCH</p><h1>Every object<br/><em>has a story.</em></h1><p className="contact-intro">For questions about a piece, the collection or a potential collaboration, we would be pleased to hear from you.</p></div><EnquiryForm/></main>; }
