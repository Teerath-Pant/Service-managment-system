import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Mail, MessageSquare, Phone, Send, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const Route = createFileRoute('/_user/contact-us')({
  component: ContactUs,
})

type FieldName = 'name' | 'email' | 'phone' | 'message'

const labelCls =
  'mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600'

const inputCls =
  'w-full rounded-xl border border-slate-400 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors hover:border-slate-500 focus:border-[#ff8c00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/25'

function ContactUs() {
  const [formData, setFormData] = useState<Record<FieldName, string>>({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission logic here
    console.log('Form submitted:', formData)
    setFormData({ name: '', email: '', phone: '', message: '' })
  }

  const field = (
    id: Exclude<FieldName, 'message'>,
    label: string,
    Icon: LucideIcon,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <div>
      <label htmlFor={id} className={labelCls}>
        <Icon size={14} className="text-[#ff8c00]" /> {label}
      </label>
      <input
        id={id}
        name={id}
        value={formData[id]}
        onChange={handleChange}
        required
        className={inputCls}
        {...props}
      />
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
          <MessageSquare size={22} />
        </div>
        <h1 className="text-3xl font-bold text-[#1f2937]">Contact Us</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Have questions or need help? Fill out the form below and we'll get
          back to you as soon as possible.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-300 bg-white p-6 shadow-md sm:p-8"
      >
        {field('name', 'Name', User, {
          type: 'text',
          placeholder: 'Your full name',
          autoComplete: 'name',
        })}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {field('email', 'Email', Mail, {
            type: 'email',
            placeholder: 'you@example.com',
            autoComplete: 'email',
          })}
          {field('phone', 'Phone', Phone, {
            type: 'tel',
            placeholder: '9876543210',
            inputMode: 'numeric',
            autoComplete: 'tel',
          })}
        </div>

        <div>
          <label htmlFor="message" className={labelCls}>
            <MessageSquare size={14} className="text-[#ff8c00]" /> Message
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            placeholder="How can we help you?"
            className={`${inputCls} resize-y`}
          />
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff8c00] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/15 transition hover:bg-[#e67e00] focus:outline-none focus:ring-2 focus:ring-[#ff8c00] focus:ring-offset-2 active:scale-[0.98]"
        >
          <Send size={16} />
          Send Message
        </button>
      </form>
    </div>
  )
}
