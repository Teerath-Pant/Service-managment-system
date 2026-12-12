import { createFileRoute } from '@tanstack/react-router'
import { createPageSeoHead } from '@/lib/seo'
import { useState } from 'react'

export const Route = createFileRoute('/_user/contact-us')({
  head: ({ matches }) => ({
    ...createPageSeoHead(
      matches.at(-1)?.pathname ?? "/",
      "Contact Hovisu",
      "Contact the Hovisu team for help with home services, bookings, or your account.",
    ),
    meta: [
      { title: "Contact Hovisu" },
      {
        name: "description",
        content:
          "Contact the Hovisu team for help with home services, bookings, or your account.",
      },
      { property: "og:title", content: "Contact Hovisu" },
      {
        property: "og:description",
        content:
          "Contact the Hovisu team for help with home services, bookings, or your account.",
      },
      { name: "twitter:title", content: "Contact Hovisu" },
      {
        name: "twitter:description",
        content:
          "Contact the Hovisu team for help with home services, bookings, or your account.",
      },
    ],
  }),
  component: ContactUs,
})

function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  
  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission logic here
    console.log('Form submitted:', formData)
    setFormData({ name: '', email: '', phone: '', message: '' })
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4 text-[#1f2937]">Contact Us</h1>
      <p className="mb-8 text-gray-600">
        Have questions or need help? Please fill out the form below and we'll get back to you as soon as possible.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[#1f2937] mb-1">
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-colors"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#1f2937] mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-colors"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-[#1f2937] mb-1">
            Phone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-colors"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-[#1f2937] mb-1">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:border-transparent transition-colors"
          ></textarea>
        </div>

        <button
          type="submit"
          className="px-6 py-2 bg-[#ff8c00] text-white font-medium rounded-md hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:ring-offset-2 transition-colors"
        >
          Send Message
        </button>
      </form>
    </div>
  )
}
