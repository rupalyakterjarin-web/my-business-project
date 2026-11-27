import { Clock, Facebook, MapPin, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { STORE_INFO, STUDIO_IMAGE_ASSETS } from '../data/seedCatalog.ts';
import { storeApi } from '../services/api.ts';

interface StoreAndContactViewProps {
  mode: 'store' | 'contact';
}

export function StoreAndContactView({ mode }: StoreAndContactViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Boutique Styling & Sizing Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState('');
  const [sendError, setSendError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSentSuccess('');
    setSendError('');
    try {
      await storeApi.submitContact({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setSentSuccess('Thank you for reaching out. Our Rayerbag boutique team will call or message you shortly.');
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      {/* Header */}
      <div className="max-w-2xl space-y-2">
        <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
          {mode === 'store' ? 'Physical Flagship Boutique' : 'Concierge & Policies'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#261C17]">
          {mode === 'store'
            ? 'Visit Nooréa in Rayerbag, Dhaka'
            : 'Contact Us, Delivery & Return Policy'}
        </h1>
        <p className="text-base text-[#5B4D45]">
          Experience our fabrics in person at our Rayerbag flagship, or connect via WhatsApp and Facebook for instant styling and nationwide courier support.
        </p>
      </div>

      {/* Store Location + Map Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-[#F2ECE4] border border-[#DDD3C6] p-7 space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#261C17]">
              Rayerbag Flagship Atelier
            </h2>

            <div className="space-y-4 text-sm text-[#4A3D36]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B99156] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#261C17]">{STORE_INFO.address}</p>
                  <p className="text-xs text-[#6D5D54] mt-0.5">{STORE_INFO.landmark}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#B99156] shrink-0 mt-1" />
                <div className="space-y-1 text-xs">
                  {STORE_INFO.hours.map((h) => (
                    <p key={h.days}>
                      <strong className="text-[#261C17]">{h.days}:</strong> {h.time}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#B99156] shrink-0" />
                <span className="tabular-nums font-medium text-[#261C17]">
                  {STORE_INFO.phoneDisplay}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#DDD3C6] flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent('Assalamu Alaikum Nooréa Dhaka! I have a question about your Rayerbag store.')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Stylist</span>
            </a>

            <a
              href={STORE_INFO.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9B9A6] text-[#261C17] text-xs font-medium hover:bg-[#EAE1D5] transition-colors"
            >
              <Facebook className="w-4 h-4" />
              <span>Facebook Page</span>
            </a>

            <a
              href="https://maps.google.com/?q=Rayerbag,Kadamtali,Dhaka,Bangladesh"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9B9A6] text-[#261C17] text-xs font-medium hover:bg-[#EAE1D5] transition-colors"
            >
              <MapPin className="w-4 h-4" />
              <span>Open Google Maps</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 aspect-[16/9] lg:aspect-auto min-h-[320px] bg-[#E6DDD2] border border-[#DDD3C6] overflow-hidden relative">
          <img
            src={STUDIO_IMAGE_ASSETS.hero}
            alt="Nooréa Dhaka boutique interior in Rayerbag"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#261C17]/75 via-[#261C17]/15 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-[#FAF7F2] space-y-1">
            <p className="text-xs tracking-[0.14em] uppercase text-[#E8CFCB]">
              In-Store Alterations &amp; Pickup
            </p>
            <p className="font-display text-2xl sm:text-3xl font-medium">
              Private Trial Room &amp; Same-Day Rayerbag Pickup
            </p>
          </div>
        </div>
      </div>

      {/* Delivery & Return Policies + Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#261C17]">
              <Truck className="w-4 h-4 text-[#B99156]" />
              <h3 className="font-display text-2xl font-semibold">
                Bangladesh Delivery Information
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-[#4A3D36]">
              <li>• <strong>Inside Dhaka City:</strong> 24–48 hours via dedicated rider (৳80, complimentary on orders over ৳3,500).</li>
              <li>• <strong>Outside Dhaka (All 64 Districts):</strong> 3–5 business days via Steadfast / Pathao / RedX (৳140).</li>
              <li>• <strong>Rayerbag Boutique Pickup:</strong> Ready within 2 hours at House 14, Road 3, Rayerbag, Dhaka (Free).</li>
              <li>• <strong>Accepted Payments:</strong> Cash on Delivery (COD), bKash, Nagad, and Rocket.</li>
            </ul>
          </div>

          <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#261C17]">
              <ShieldCheck className="w-4 h-4 text-[#B99156]" />
              <h3 className="font-display text-2xl font-semibold">
                7-Day Exchange &amp; Return Policy
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-[#4A3D36]">
              <li>• Inspect your parcel in front of the delivery rider before paying for Cash on Delivery orders.</li>
              <li>• Unworn, unwashed garments with original Nooréa tags may be exchanged for a different size or style within 7 days.</li>
              <li>• Full refund or instant replacement for any manufacturing defect or wrong item delivered.</li>
            </ul>
          </div>
        </div>

        {/* Working Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-[#FAF7F2] border border-[#DDD3C6] p-7 space-y-4"
        >
          <h3 className="font-display text-2xl font-semibold text-[#261C17]">
            Send a Message to Our Boutique
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
            />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
            >
              <option>Boutique Styling &amp; Sizing Inquiry</option>
              <option>Custom Bridal / Party Order</option>
              <option>Order or Courier Support</option>
              <option>Wholesale / Boutique Collaboration</option>
            </select>
          </div>

          <textarea
            required
            rows={4}
            placeholder="Write your inquiry or custom measurement request..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
          />

          {sentSuccess && <p className="text-xs font-medium text-[#261C17]">{sentSuccess}</p>}
          {sendError && <p className="text-xs font-medium text-red-700">{sendError}</p>}

          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {sending ? 'Sending...' : 'Send Inquiry'}
          </button>
        </form>
      </div>
    </section>
  );
}
