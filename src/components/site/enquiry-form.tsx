import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { submitEnquiry } from "@/lib/gym/public-api";
import { enquirySchema } from "@/lib/gym/validators";
import { waLink } from "@/lib/gym/format";
import { JOIN_MESSAGE, type Plan } from "@/lib/gym/types";

type FormValues = {
  category: "membership" | "contact";
  name: string;
  phone: string;
  email: string;
  subject: string;
  planInterest: string;
  fitnessGoal: string;
  contactMethod: "phone" | "whatsapp" | "email";
  message: string;
  company: string;
};

export function EnquiryForm({
  category,
  plans,
  whatsapp,
}: {
  category: "membership" | "contact";
  plans: Plan[];
  whatsapp: string;
}) {
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const form = useForm<FormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      category,
      name: "",
      phone: "",
      email: "",
      subject: category === "contact" ? "Visit or question" : "Membership enquiry",
      planInterest: "",
      fitnessGoal: "",
      contactMethod: "whatsapp",
      message: "",
      company: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setError("");
    try {
      const result = await submitEnquiry({ data: { ...values, category } });
      setCode(result.code);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send that enquiry.");
    }
  }

  if (code) {
    const message =
      category === "membership"
        ? `${JOIN_MESSAGE} My enquiry ID is ${code}.`
        : `Hello IMPACT UNISEX GYM, I just sent enquiry ${code}.`;
    return (
      <div className="border border-lime/40 bg-panel p-6" role="status">
        <p className="font-display text-xs font-bold tracking-brand text-lime">ENQUIRY RECEIVED</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold uppercase italic">We have it.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your reference is <span className="font-semibold text-fg">{code}</span>. This is an enquiry, not a
          purchased membership. The gym will contact you on the number you shared.
        </p>
        <a href={waLink(whatsapp, message)} target="_blank" rel="noreferrer" className="pill pill-solid mt-6">
          Continue on WhatsApp
          <ArrowRight className="size-4" />
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...form.register("company")} />
      <input type="hidden" {...form.register("category")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Full name</span>
          <input className="admin-input" autoComplete="name" {...form.register("name")} />
          <FieldError message={form.formState.errors.name?.message} />
        </label>
        <label>
          <span className="field-label">Mobile number</span>
          <input className="admin-input" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" {...form.register("phone")} />
          <FieldError message={form.formState.errors.phone?.message} />
        </label>
      </div>
      <label>
        <span className="field-label">Email (optional)</span>
        <input className="admin-input" type="email" autoComplete="email" {...form.register("email")} />
        <FieldError message={form.formState.errors.email?.message} />
      </label>
      {category === "membership" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="field-label">Interested plan</span>
            {plans.length > 0 ? (
              <select className="admin-select" {...form.register("planInterest")}>
                <option value="">Not sure yet</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.name}>
                    {plan.name}
                  </option>
                ))}
              </select>
            ) : (
              <input className="admin-input" placeholder="Ask the gym for current options" {...form.register("planInterest")} />
            )}
          </label>
          <label>
            <span className="field-label">Fitness goal</span>
            <select className="admin-select" {...form.register("fitnessGoal")}>
              <option value="">Select</option>
              <option>Strength</option>
              <option>Weight loss</option>
              <option>Building muscle</option>
              <option>General fitness</option>
              <option>Not sure yet</option>
            </select>
          </label>
        </div>
      ) : (
        <label>
          <span className="field-label">Subject</span>
          <input className="admin-input" {...form.register("subject")} />
        </label>
      )}
      <label>
        <span className="field-label">Preferred contact</span>
        <select className="admin-select" {...form.register("contactMethod")}>
          <option value="whatsapp">WhatsApp</option>
          <option value="phone">Phone call</option>
          <option value="email">Email</option>
        </select>
      </label>
      <label>
        <span className="field-label">{category === "contact" ? "Message" : "Additional message"}</span>
        <textarea className="admin-area" {...form.register("message")} />
        <FieldError message={form.formState.errors.message?.message} />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button type="submit" className="pill pill-solid w-full sm:w-auto" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Sending…" : "Send enquiry"}
        <ArrowRight className="size-4" />
      </button>
      <p className="text-xs leading-relaxed text-muted">
        Sending this form does not purchase a membership or reserve a slot. It asks the gym to contact you.
      </p>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1 block text-xs text-danger">{message}</span>;
}
