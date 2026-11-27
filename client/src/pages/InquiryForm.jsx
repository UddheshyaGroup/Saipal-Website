import { useState } from "react";
import Input from "../components/layout/resuables/Input";
import Toast from "../components/layout/resuables/Toast";
import { AnimatePresence } from "framer-motion";
import { emailService } from "../services/emailService";

export default function InquiryForm() {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        mobile: "",
        contact: "",
        message: "",
    });

    const [status, setStatus] = useState({
        submitting: false,
        info: { error: false, msg: null },
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const clearStatus = () => {
        setStatus((prev) => ({ ...prev, info: { error: false, msg: null } }));
    };

    const handleResponse = (resStatus, msg) => {
        if (resStatus === 200) {
            setStatus({
                submitting: false,
                info: { error: false, msg },
            });
            setFormData({
                fullName: "",
                email: "",
                mobile: "",
                contact: "",
                message: "",
            });
        } else {
            setStatus({
                submitting: false,
                info: { error: true, msg },
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus((prevStatus) => ({ ...prevStatus, submitting: true }));

        const subject = `New College Inquiry from ${formData.fullName}`;
        const htmlContent = `
            <h3>New College Inquiry Submission</h3>
            <p><strong>Full Name:</strong> ${formData.fullName}</p>
            <p><strong>Email:</strong> ${formData.email}</p>
            <p><strong>Mobile:</strong> ${formData.mobile}</p>
            <p><strong>Contact:</strong> ${formData.contact || "N/A"}</p>
            <p><strong>Message:</strong></p>
            <p>${formData.message}</p>
        `;

        try {
            await emailService.sendEmail({
                type: "college",
                subject,
                htmlContent,
                replyTo: { email: formData.email, name: formData.fullName },
                templateParams: {
                    subject,
                    from_name: formData.fullName,
                    from_email: formData.email,
                    mobile: formData.mobile,
                    phone: formData.mobile,
                    contact: formData.contact || "N/A",
                    message: formData.message,
                },
            });
            handleResponse(200, "Inquiry submitted successfully! Our team will contact you shortly.");
        } catch (error) {
            handleResponse(500, error.message || "An error occurred. Please try again later.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12 font-sans">
            <AnimatePresence>
                {status.info.msg && (
                    <Toast
                        message={status.info.msg}
                        type={status.info.error ? "error" : "success"}
                        onClose={clearStatus}
                    />
                )}
            </AnimatePresence>

            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-10">
                <div className="text-center space-y-2 mb-6">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#00AEEF]">
                        Saipal College (+2 & Cambridge A-Levels)
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold text-primary">
                        Inquire Now
                    </h1>
                    <p className="text-sm text-slate-500">
                        Have questions about programs, admissions, or scholarships? Send us an inquiry and we will get back to you.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <Input
                        label="Full Name *"
                        name="fullName"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        label="Email *"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                            label="Mobile *"
                            name="mobile"
                            type="tel"
                            placeholder="e.g. 98XXXXXXXX"
                            value={formData.mobile}
                            onChange={handleChange}
                            required
                        />

                        <Input
                            label="Contact"
                            name="contact"
                            type="text"
                            placeholder="Alternate / Guardian contact"
                            value={formData.contact}
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-1">Message *</label>
                        <textarea
                            name="message"
                            value={formData.message}
                            rows="4"
                            onChange={handleChange}
                            required
                            className="input resize-none"
                            placeholder="Write your inquiry or questions..."
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={status.submitting}
                            className={`w-full bg-primary hover:bg-accent transition text-white font-semibold py-3.5 rounded-xl shadow-md ${status.submitting ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                            {status.submitting ? "Submitting..." : "Inquire Now"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
