import ContactForm from "@/components/ContactForm";
import { PageIntro, Photo } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).contact.title }; }

export default async function Contact() {
  const { contact, site } = await getContent();
  return (
    <>
      <PageIntro title={contact.title} intro={contact.intro} />
      <section className="shell grid12 gap-y-16">
        <div className="space-y-8 md:col-span-4">
          <dl className="space-y-6">
            <div><dt className="meta">{contact.form.email}</dt><dd className="mt-1 text-lg"><a className="link !text-lg" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            {contact.details.map((d, i) => <div key={i}><dt className="meta">{d.label}</dt><dd className="mt-1 text-lg">{d.value}</dd></div>)}
          </dl>
          <Photo src={contact.image} alt={contact.imageAlt} ratio="4 / 5" />
        </div>
        <div className="md:col-span-7 md:col-start-6"><ContactForm labels={contact.form} /></div>
      </section>
    </>
  );
}
