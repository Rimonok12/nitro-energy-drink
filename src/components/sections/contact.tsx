"use client";

import { ArrowRight, Check, Loader2, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useId, useRef, useState, type ChangeEvent, type ReactNode, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";

import { socialLinks } from "@/components/icons/social-icons";
import { RevealLine } from "@/components/motion/reveal-line";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Channel = {
  label: string;
  value: string;
  href?: string;
  Icon: LucideIcon;
};

const channels: Channel[] = [
  { label: "Email", value: "hello@nitro.energy", href: "mailto:hello@nitro.energy", Icon: Mail },
  { label: "Phone", value: "+1 (555) 012-2002", href: "tel:+15550122002", Icon: Phone },
  { label: "Visit", value: "201 Voltage Ave, Los Angeles, CA", Icon: MapPin },
];

const FIELDS = ["name", "email", "message"] as const;

type Field = (typeof FIELDS)[number];
type FormValues = Record<Field, string>;
type FormErrors = Partial<Record<Field, string>>;

const EMPTY_VALUES: FormValues = { name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBMIT_DELAY_MS = 900;

const introVariants = stagger(0.1);

// Shared by the Input and the native textarea so both fields match.
const fieldClassName =
  "w-full min-w-0 rounded-none border border-input bg-input/30 px-4 text-base transition-colors outline-hidden placeholder:text-white/50 hover:border-white/25 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive/50 aria-invalid:ring-3 aria-invalid:ring-destructive/40 md:text-base";

function validateField(field: Field, value: string): string | undefined {
  const trimmed = value.trim();

  switch (field) {
    case "name":
      return trimmed ? undefined : "Please enter your name.";
    case "email":
      if (!trimmed) return "Please enter your email.";
      return EMAIL_PATTERN.test(trimmed) ? undefined : "That email doesn’t look right.";
    case "message":
      return trimmed ? undefined : "Please write a short message.";
  }
}

function validate(values: FormValues) {
  const errors: FormErrors = {};
  for (const field of FIELDS) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

function simulateRequest() {
  return new Promise<void>((resolve) => setTimeout(resolve, SUBMIT_DELAY_MS));
}

const errorIdFor = (fieldId: string) => `${fieldId}-error`;

export function Contact() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-heading"
      className="relative overflow-hidden py-24 outline-hidden sm:py-32 lg:py-40"
    >
      <OutlineWord />

      <div className="relative page-container grid gap-16 lg:grid-cols-2 lg:items-center xl:gap-24">
        <ContactIntro />
        <ContactCard />
      </div>
    </section>
  );
}

/** Huge outlined wordmark that drifts sideways behind the section. */
function OutlineWord() {
  const wordRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: wordRef, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);

  return (
    <motion.span
      ref={wordRef}
      aria-hidden="true"
      style={{ x }}
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 type-display text-[36vw] leading-none whitespace-nowrap text-white/8 select-none type-outline motion-reduce:transform-none!"
    >
      NITRO
    </motion.span>
  );
}

function ContactIntro() {
  return (
    <motion.div
      variants={introVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.p
        variants={fadeUp}
        className="flex items-center gap-3 text-xs font-medium tracking-[0.3em] text-brand uppercase"
      >
        <span aria-hidden="true" className="h-px w-10 bg-brand" />
        Contact
      </motion.p>

      <h2
        id="contact-heading"
        className="mt-6 type-display text-[min(12vw,6.5rem)] lg:text-[clamp(3.5rem,5.4vw,7rem)]"
      >
        <RevealLine>Get the rush</RevealLine>
        <RevealLine className="type-gradient">First.</RevealLine>
      </h2>

      <motion.p
        variants={fadeUp}
        className="mt-8 max-w-md text-base leading-relaxed text-white/60 sm:text-lg"
      >
        Sponsorships, stockists or a flavour idea you can’t shake. Drop us a line and the NITRO crew will take
        it from there.
      </motion.p>

      <motion.address variants={fadeUp} className="mt-10 not-italic">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          {channels.map((channel) => (
            <li key={channel.label}>
              <ChannelItem {...channel} />
            </li>
          ))}
        </ul>
      </motion.address>

      <motion.div variants={fadeUp} className="mt-10">
        <SocialLinks />
      </motion.div>
    </motion.div>
  );
}

function ChannelItem({ label, value, href, Icon }: Channel) {
  const content = (
    <>
      <span className="grid size-11 shrink-0 place-items-center border border-white/10 bg-white/[0.03] text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-black">
        <Icon className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-xs tracking-[0.2em] text-white/50 uppercase">{label}</span>
        <span className="text-base text-white transition-colors duration-300 group-hover:text-brand">
          {value}
        </span>
      </span>
    </>
  );

  if (!href) return <div className="flex items-center gap-4">{content}</div>;

  return (
    <a
      href={href}
      className="group inline-flex items-center gap-4 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-hidden"
    >
      {content}
    </a>
  );
}

function SocialLinks() {
  return (
    <ul className="flex flex-wrap gap-3">
      {socialLinks.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Nitro on ${label}`}
            className="grid size-[42px] place-items-center rounded-full border border-brand text-brand transition duration-300 ease-out-expo hover:-translate-y-1 hover:bg-brand hover:text-black focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-hidden"
          >
            <Icon className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function ContactCard() {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      className="@container relative isolate border border-white/10 bg-white/[0.03] p-6 sm:p-10 xl:p-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 -z-10 bg-radial from-brand/10 to-transparent to-70%"
      />
      <span
        aria-hidden="true"
        className="absolute -top-px -left-px size-5 border-t-2 border-l-2 border-brand"
      />
      <span
        aria-hidden="true"
        className="absolute -right-px -bottom-px size-5 border-r-2 border-b-2 border-brand"
      />

      <h3 className="type-display text-3xl sm:text-4xl">Let’s talk</h3>
      <p className="mt-3 text-sm text-white/50">Fill in the form and we’ll reply within 24 hours.</p>

      <ContactForm />
    </motion.div>
  );
}

function ContactForm() {
  const formId = useId();
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [wantsDrops, setWantsDrops] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fieldId = (field: Field) => `${formId}-${field}`;

  function revalidate(field: Field, value: string) {
    setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  }

  function controlProps(field: Field) {
    const error = errors[field];

    return {
      id: fieldId(field),
      name: field,
      value: values[field],
      required: true,
      readOnly: isSubmitting,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorIdFor(fieldId(field)) : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { value } = event.currentTarget;
        setValues((current) => ({ ...current, [field]: value }));
        // A flagged field is re-checked on every keystroke so the message clears once it's fixed.
        if (error) revalidate(field, value);
      },
      // Untouched empty fields stay quiet on blur; they are caught on submit instead.
      onBlur: () => {
        if (values[field].trim()) revalidate(field, values[field]);
      },
    };
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);
    const firstInvalid = FIELDS.find((field) => nextErrors[field]);

    if (firstInvalid) {
      // Commit the messages first so the focused field is announced together with its error.
      flushSync(() => setErrors(nextErrors));
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    await simulateRequest();
    setIsSubmitting(false);

    setValues(EMPTY_VALUES);
    setWantsDrops(false);
    toast.success("Thanks! We'll be in touch soon.", {
      description: wantsDrops ? "You're on the list for new flavour drops." : undefined,
    });
  }

  // Columns follow the card's width rather than the viewport: on lg the card sits in a narrow column.
  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8 grid gap-6 @md:grid-cols-2">
      <FormField id={fieldId("name")} label="Name" error={errors.name}>
        <Input
          {...controlProps("name")}
          autoComplete="name"
          placeholder="Your name"
          className={cn(fieldClassName, "h-12")}
        />
      </FormField>

      <FormField id={fieldId("email")} label="Email" error={errors.email}>
        <Input
          {...controlProps("email")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={cn(fieldClassName, "h-12")}
        />
      </FormField>

      <FormField id={fieldId("message")} label="Message" error={errors.message} className="@md:col-span-2">
        <textarea
          {...controlProps("message")}
          rows={5}
          placeholder="Tell us what’s on your mind…"
          className={cn(fieldClassName, "min-h-36 resize-y py-3")}
        />
      </FormField>

      <div className="flex flex-col gap-6 @md:col-span-2 @lg:flex-row @lg:items-center @lg:justify-between">
        <DropsCheckbox checked={wantsDrops} onCheckedChange={setWantsDrops} />
        <SubmitButton pending={isSubmitting} />
      </div>
    </form>
  );
}

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

function FormField({ id, label, error, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <label htmlFor={id} className="text-xs font-medium tracking-[0.2em] text-white/55 uppercase">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={errorIdFor(id)}
          className="animate-in text-sm text-destructive duration-200 fade-in-0 slide-in-from-top-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}

type DropsCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

function DropsCheckbox({ checked, onCheckedChange }: DropsCheckboxProps) {
  return (
    <label className="group inline-flex cursor-pointer items-center gap-3 select-none">
      <span className="grid size-5 shrink-0 place-items-center">
        <input
          type="checkbox"
          name="flavourDrops"
          checked={checked}
          onChange={(event) => onCheckedChange(event.currentTarget.checked)}
          className="peer col-start-1 row-start-1 size-5 cursor-pointer appearance-none border border-white/30 transition-colors checked:border-brand checked:bg-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-hidden"
        />
        <Check
          strokeWidth={3}
          className="pointer-events-none col-start-1 row-start-1 size-3.5 text-black opacity-0 transition-opacity peer-checked:opacity-100"
        />
      </span>
      <span className="text-sm text-white/70 transition-colors group-hover:text-white">
        Send me new flavour drops
      </span>
    </label>
  );
}

function SubmitButton({ pending }: { pending: boolean }) {
  // focusableWhenDisabled keeps keyboard focus on the button while the request is in flight.
  return (
    <Button
      type="submit"
      disabled={pending}
      focusableWhenDisabled
      aria-busy={pending || undefined}
      className="h-11 w-full cursor-pointer gap-3 rounded-none bg-brand px-[45px] text-base text-black duration-300 ease-out-expo hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black aria-busy:pointer-events-none @lg:w-auto @lg:min-w-52"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Sending…
        </>
      ) : (
        <>
          Send message
          <ArrowRight className="size-4 transition-transform duration-300 group-hover/button:translate-x-1" />
        </>
      )}
    </Button>
  );
}
