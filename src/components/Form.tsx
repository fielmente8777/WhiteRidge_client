"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import { countries } from "@/data/countryCode";

const CONTACT_API = "https://nexon.eazotel.com/eazotel/addcontacts";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "w-full bg-transparent no-spinner text-[#686767] p-4 resize-none border border-[#D6D6D6] text-sm placeholder:text-[#9A9A9A] focus:outline-none focus:border-primary transition-colors disabled:opacity-60";

const Form = () => {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State updates are async, so a fast double click can get past an
  // `isSubmitting` check. The ref flips synchronously and blocks it.
  const inFlight = useRef(false);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setUserPhone(value);
    setPhoneError(
      value.length > 0 && value.length < 10 ? "Please enter a valid 10-digit number" : ""
    );
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserEmail(value);
    setEmailError(
      value && !EMAIL_REGEX.test(value) ? "Please enter a valid email address" : ""
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;

    setSubmitError("");

    if (userPhone.length !== 10) {
      setPhoneError("Phone number must be exactly 10 digits.");
      return;
    }
    if (!EMAIL_REGEX.test(userEmail.trim())) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);

    try {
      const { data } = await axios.post(
        CONTACT_API,
        {
          Domain: "whiteridgehotel",
          email: userEmail.trim(),
          Name: userName.trim(),
          Contact: `${countryCode} ${userPhone}`,
          Description: userMessage.trim(),
        },
        { headers: { "Content-Type": "application/json" }, timeout: 15000 }
      );

      if (data?.Status) {
        // Keep the lock on: the page is navigating away.
        router.push("/thank-you");
        return;
      }
      setSubmitError("Something went wrong. Please try again.");
    } catch (error) {
      console.error(error);
      setSubmitError(
        "We couldn't send your message. Please check your connection and try again."
      );
    }

    inFlight.current = false;
    setIsSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 h-full max-md:mt-6 text-base w-full"
      id="contact"
      aria-busy={isSubmitting}
    >
      <fieldset disabled={isSubmitting} className="flex flex-col gap-4 w-full">
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Your Full Name*"
          required
          autoComplete="name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          className={`${inputClass} bg-white`}
        />

        <div className="flex flex-col gap-2">
          <div className="flex gap-2 text-sm border border-[#D6D6D6] rounded-sm bg-white focus-within:border-primary transition-colors">
            <select
              id="countryCode"
              name="countryCode"
              value={countryCode}
              aria-label="Country Code"
              onChange={(e) => setCountryCode(e.target.value)}
              className="bg-transparent border-r ps-2 py-4 border-[#d6d6d6] text-[#686767] focus:outline-none"
              style={{ width: `${countryCode.length + 8}ch` }}
            >
              {countries.map((country, index) => (
                <option
                  key={index}
                  value={country.code}
                  className="text-[#9A9A9A] p-0 m-0"
                >
                  {country.code} {country.name}
                </option>
              ))}
            </select>
            <input
              type="tel"
              inputMode="numeric"
              id="phone"
              name="contact"
              placeholder="Mobile Number*"
              required
              autoComplete="tel-national"
              value={userPhone}
              onChange={handlePhoneChange}
              aria-invalid={!!phoneError}
              className="w-full bg-transparent text-sm px-1 py-4 text-[#686767] placeholder:text-[#9A9A9A] focus:outline-none"
            />
          </div>
          {phoneError && <p className="text-sm text-red-500">{phoneError}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Email ID*"
            required
            autoComplete="email"
            value={userEmail}
            onChange={handleEmailChange}
            aria-invalid={!!emailError}
            className={`${inputClass} bg-white`}
          />
          {emailError && <p className="text-sm text-red-500">{emailError}</p>}
        </div>

        <textarea
          id="message"
          name="message"
          placeholder="Tell us something about your enquiry!"
          required
          rows={5}
          value={userMessage}
          onChange={(e) => setUserMessage(e.target.value)}
          className={`${inputClass} bg-white`}
        />
      </fieldset>

      {submitError && (
        <p role="alert" className="text-sm text-red-500">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 text-white bg-primary self-center text-md px-8 py-3 font-semibold rounded-sm transition-all duration-300 ease-in-out hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
      >
        {isSubmitting && (
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
          />
        )}
        {isSubmitting ? "Sending..." : "Submit"}
      </button>
    </form>
  );
};

export default Form;
