import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaCheck, FaWhatsapp } from "react-icons/fa";
import { FiMail, FiPhone } from "react-icons/fi";

export const metadata: Metadata = {
  title: "Thank You | White Ridge Hotel, Dharamshala",
  description:
    "Thank you for contacting White Ridge Hotel. Our team will get back to you shortly.",
  robots: { index: false, follow: true },
};

const contactOptions = [
  {
    label: "Call us",
    value: "+91 98160 91658",
    href: "tel:+919816091658",
    icon: <FiPhone className="h-5 w-5" />,
    newTab: false,
  },
  {
    label: "WhatsApp",
    value: "+91 98059 64704",
    href: "https://wa.me/+919805964704?text=Hello%2C+I+would+like+to+inquire+about+room+availability+and+rates.",
    icon: <FaWhatsapp className="h-5 w-5" />,
    newTab: true,
  },
  {
    label: "Email",
    value: "info@whiteridgehotel.com",
    href: "mailto:info@whiteridgehotel.com",
    icon: <FiMail className="h-5 w-5" />,
    newTab: false,
  },
];

const ThankYouPage = () => {
  return (
    <main className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 pb-16 pt-32 md:pt-36">
      <Image
        src="/images/mount.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-bgClr/85 via-bgClr/80 to-bgClr/95" />

      <div className="w-full max-w-2xl text-center text-white">
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30">
            <FaCheck className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">
          Enquiry received
        </p>
        <h1 className="font-montaga text-4xl leading-tight md:text-6xl">
          Thank you for reaching out
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
          Our team at White Ridge Hotel has your details and will get in touch
          with you shortly. We look forward to welcoming you to Dharamshala.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="w-full rounded-sm bg-primary px-8 py-3 font-semibold text-white transition-all duration-300 hover:bg-primary/90 active:scale-95 sm:w-auto"
          >
            Back to Home
          </Link>
          <Link
            href="/rooms"
            className="w-full rounded-sm border border-white/60 px-8 py-3 font-semibold text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-bgClr active:scale-95 sm:w-auto"
          >
            Explore Our Rooms
          </Link>
        </div>

        <div className="mt-14 border-t border-white/15 pt-8">
          <p className="mb-5 text-sm uppercase tracking-[0.2em] text-white/60">
            Need an answer sooner?
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {contactOptions.map((option) => (
              <a
                key={option.label}
                href={option.href}
                target={option.newTab ? "_blank" : undefined}
                rel={option.newTab ? "noopener noreferrer" : undefined}
                className="group flex flex-col items-center gap-2 rounded-md border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-sm transition-colors duration-300 hover:border-primary/60 hover:bg-white/10"
              >
                <span className="text-primary">{option.icon}</span>
                <span className="text-xs uppercase tracking-wider text-white/60">
                  {option.label}
                </span>
                <span className="break-all text-sm font-medium text-white">
                  {option.value}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ThankYouPage;
