import SectionTitle from "../components/section-title";
import { ArrowRightIcon, MailIcon, UserIcon } from "lucide-react";
import { motion } from "framer-motion";

export default function ContactSection() {
  return (
    <>
    <div className="fixed inset-0 -z-50 pointer-events-none">
        <div className="absolute rounded-full top-[-100px] left-[20%] w-[400px] h-[400px] bg-[#D10A8A] blur-[200px]" />
        <div className="absolute rounded-full top-[200px] right-[10%] w-[400px] h-[400px] bg-[#2E08CF] blur-[200px]" />
        <div className="absolute rounded-full top-[0px] left-[50%] -translate-x-1/2 w-[400px] h-[400px] bg-[#F26A06] blur-[200px]" />
      </div>

    <div className="px-4 md:px-16 lg:px-24 xl:px-32 glass mt-10 rounded-4xl m-10">
      <center>
        <h1 className="btn glass max-w-30 mt-5">Contact</h1>
      </center>
      <SectionTitle
        title="Our Pricing Plans"
        description="A visual collection of our most recent works - each piece crafted with intention, emotion and style."
      />

      <form
        onSubmit={(e) => e.preventDefault()}
        className="grid sm:grid-cols-2 gap-3 sm:gap-5 max-w-2xl mx-auto text-slate-300 mt-16 w-full"
      >
        <motion.div
          initial={{ y: 150, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 320, damping: 70, mass: 1 }}
        >
          <p className="mb-2 font-medium">Your name</p>
          <div className="flex items-center pl-3 rounded-lg border border-slate-700 focus-within:border-pink-500">
            <UserIcon className="size-5" />
            <input
              name="name"
              type="text"
              placeholder="Enter your name"
              className="w-full p-3 outline-none bg-transparent"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 150, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 280, damping: 70, mass: 1 }}
        >
          <p className="mb-2 font-medium">Email id</p>
          <div className="flex items-center pl-3 rounded-lg border border-slate-700 focus-within:border-pink-500">
            <MailIcon className="size-5" />
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              className="w-full p-3 outline-none bg-transparent"
            />
          </div>
        </motion.div>

        <motion.div
          className="sm:col-span-2"
          initial={{ y: 150, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 240, damping: 70, mass: 1 }}
        >
          <p className="mb-2 font-medium">Message</p>
          <textarea
            name="message"
            rows={8}
            placeholder="Enter your message"
            className="focus:border-pink-500 resize-none w-full p-3 outline-none rounded-lg border border-slate-700 bg-transparent"
          />
        </motion.div>

        <motion.button
          type="submit"
          className="w-max flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white px-10 py-3 rounded-full mb-10"
          initial={{ y: 150, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 280, damping: 70, mass: 1 }}
        >
          Submit
          <ArrowRightIcon className="size-5" />
        </motion.button>
      </form>
    </div>
    </>
  );
}

