import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp, Sprout, Truck, CreditCard, RotateCcw, Gift, Leaf, Sparkles } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: React.ReactNode;
  faqs: FAQItem[];
}

export default function FAQ() {
  const navigate = useNavigate();
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const faqCategories: FAQCategory[] = [
    {
      title: 'About Our Flowers',
      icon: <Sparkles className="w-5 h-5 text-terracotta-500" />,
      faqs: [
        {
          question: 'What are Likki App flowers made of?',
          answer: 'Our flowers are handcrafted from premium, eco-friendly paper and sustainable materials. Each petal is carefully shaped by skilled artisans to create stunning, everlasting botanicals that look remarkably lifelike.'
        },
        {
          question: 'How long do the flowers last?',
          answer: 'Unlike fresh flowers that wilt in days, Likki App creations are truly everlasting! With proper care (keeping them away from moisture and direct sunlight), your flowers will maintain their beauty for years to come.'
        },
        {
          question: 'Are the colors accurate to the photos?',
          answer: 'We strive to photograph our products as accurately as possible. However, due to the handmade nature of our products and variations in screen displays, slight color variations may occur. This uniqueness is part of what makes each piece special!'
        },
        {
          question: 'Can I customize my flower arrangement?',
          answer: 'Yes! We offer customization options for special occasions. Please contact us at contact@likki.app with your requirements, and our team will work with you to create something special.'
        }
      ]
    },
    {
      title: 'Plantable Seeds - The Magic Inside',
      icon: <Sprout className="w-5 h-5 text-sage-600" />,
      faqs: [
        {
          question: 'What are the plantable seeds in Likki App flowers?',
          answer: 'This is what makes Likki App truly unique! Each of our paper flowers contains real, viable flower seeds embedded within. After enjoying your everlasting paper blooms, you can plant them to grow real flowers - it\'s the gift that keeps on giving!'
        },
        {
          question: 'How do I plant the seeds from my flowers?',
          answer: 'When you\'re ready to plant: (1) Gently tear or cut the paper petals into small pieces, (2) Place them in a pot with good quality soil about 1cm deep, (3) Water regularly and keep in indirect sunlight, (4) Watch your real flowers bloom in 4-8 weeks!'
        },
        {
          question: 'What type of flowers will grow from the seeds?',
          answer: 'Our flowers contain a mix of wildflower and marigold seeds - hardy varieties that grow well in Indian climate conditions. The exact bloom will be a beautiful surprise!'
        },
        {
          question: 'How long are the seeds viable?',
          answer: 'The seeds remain viable for up to 2 years when the flowers are kept in proper conditions (away from moisture and extreme temperatures). We recommend planting within a year for best germination rates.'
        },
        {
          question: 'Can I plant the entire flower?',
          answer: 'Yes! You can plant the entire paper flower. The paper is biodegradable and will break down in soil, releasing the seeds. Just bury it about 1-2cm deep in soil and water regularly.'
        }
      ]
    },
    {
      title: 'Ordering & Payment',
      icon: <CreditCard className="w-5 h-5 text-forest-600" />,
      faqs: [
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major payment methods via UPI, Credit/Debit Cards, Net Banking, and digital wallets. All transactions are 100% secure.'
        },
        {
          question: 'Is it safe to pay online?',
          answer: 'Absolutely! We use Razorpay, India\'s leading payment gateway, which employs bank-grade security and encryption. Your payment details are never stored on our servers.'
        },
        {
          question: 'Will I receive an invoice?',
          answer: 'Yes! A receipt is emailed to you after successful payment.'
        },
        {
          question: 'Can I cancel my order after placing it?',
          answer: 'Orders can be cancelled within 2 hours of placement if they haven\'t entered processing. After that, please contact our support team, and we\'ll do our best to accommodate your request.'
        }
      ]
    },
    {
      title: 'Shipping & Delivery',
      icon: <Truck className="w-5 h-5 text-sage-600" />,
      faqs: [
        {
          question: 'Where do you deliver?',
          answer: 'We currently deliver across India through our trusted logistics partners. We\'re working on expanding to international shipping soon!'
        },
        {
          question: 'How long does delivery take?',
          answer: 'Orders are processed within 2-3 business days. Delivery typically takes 5-7 business days depending on your location. Metro cities usually receive orders faster.'
        },
        {
          question: 'How can I track my order?',
          answer: 'Once your order is shipped, you\'ll receive a tracking number via SMS and email. You can track your package in real-time through our logistics partner\'s website.'
        },
        {
          question: 'What if my package arrives damaged?',
          answer: 'We pack our flowers with utmost care, but if your package arrives damaged, please take photos and contact us within 24 hours. We\'ll arrange a replacement or refund immediately.'
        },
        {
          question: 'Do you offer express delivery?',
          answer: 'Yes! Express delivery options are available at checkout for select locations. Express orders are prioritized and typically delivered within 2-3 business days.'
        }
      ]
    },
    {
      title: 'Returns & Refunds',
      icon: <RotateCcw className="w-5 h-5 text-terracotta-500" />,
      faqs: [
        {
          question: 'What is your return policy?',
          answer: 'We offer a 3-day return policy from the date of delivery. Products must be unused, in original packaging, and in the same condition as received. All returns undergo quality inspection before refund approval.'
        },
        {
          question: 'How do I initiate a return?',
          answer: 'Email us at contact@likki.app with your order number, reason for return, and photos of the product. Our team will guide you through the return process within 24 hours.'
        },
        {
          question: 'When will I receive my refund?',
          answer: 'Once your return is received and passes quality inspection, refunds are processed within 7-10 business days to your original payment method.'
        },
        {
          question: 'Are there any items that cannot be returned?',
          answer: 'Customized or personalized orders cannot be returned unless they arrive defective. Items showing signs of use or damage caused by the customer are also not eligible for returns.'
        }
      ]
    },
    {
      title: 'Gifting',
      icon: <Gift className="w-5 h-5 text-terracotta-400" />,
      faqs: [
        {
          question: 'Can I send flowers as a gift?',
          answer: 'Absolutely! Likki App makes a perfect gift. You can add a gift message at checkout and we\'ll include a beautiful gift card with your personal message.'
        },
        {
          question: 'Do you offer gift wrapping?',
          answer: 'Yes! Premium gift wrapping is available as an add-on option. Your flowers will arrive in elegant packaging, perfect for any occasion.'
        },
        {
          question: 'Can I schedule a delivery for a specific date?',
          answer: 'We\'re working on adding scheduled delivery options. Currently, please place your order 7-10 days before the desired date to ensure timely delivery.'
        }
      ]
    },
    {
      title: 'Care & Maintenance',
      icon: <Leaf className="w-5 h-5 text-sage-500" />,
      faqs: [
        {
          question: 'How do I care for my Likki App flowers?',
          answer: 'Keep your flowers away from direct sunlight and moisture. Dust gently with a soft brush or use a hairdryer on cool setting. With proper care, they\'ll remain beautiful for years!'
        },
        {
          question: 'Can the flowers get wet?',
          answer: 'No, please keep your flowers away from water and high humidity as they\'re made of paper. If they accidentally get wet, let them dry naturally in a well-ventilated area.'
        },
        {
          question: 'Can I keep them outdoors?',
          answer: 'Our flowers are designed for indoor use only. Outdoor exposure to sun, rain, and weather elements will damage them. For outdoor decor, consider our weather-resistant options (coming soon!).'
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-sage-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-sage-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-forest-600" />
            </button>
            <div className="flex items-center gap-3">
              <HelpCircle className="w-6 h-6 text-sage-600" />
              <h1 className="text-xl font-serif font-bold text-forest-800">Frequently Asked Questions</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-forest-700 mb-4">
            How can we help you?
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about our everlasting paper flowers,
            plantable seeds, ordering, shipping, and more.
          </p>
        </div>

        {/* Plantable Seeds Highlight */}
        <div className="bg-gradient-to-r from-sage-100 to-cream-100 rounded-2xl p-6 mb-10 border border-sage-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
              <Sprout className="w-6 h-6 text-sage-600" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-forest-700 text-lg mb-2">
                Discover the Magic of Plantable Seeds!
              </h3>
              <p className="text-gray-600 text-sm">
                Every Likki App flower contains real seeds that can grow into beautiful blooms.
                Check out our "Plantable Seeds" section below to learn how to grow real flowers from your gift!
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {faqCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="bg-white rounded-2xl shadow-sm border border-sage-100 overflow-hidden">
              {/* Category Header */}
              <div className="bg-gradient-to-r from-sage-50 to-cream-50 px-6 py-4 border-b border-sage-100">
                <div className="flex items-center gap-3">
                  {category.icon}
                  <h3 className="font-serif font-bold text-forest-700 text-lg">{category.title}</h3>
                </div>
              </div>

              {/* FAQ Items */}
              <div className="divide-y divide-sage-100">
                {category.faqs.map((faq, faqIndex) => {
                  const itemId = `${categoryIndex}-${faqIndex}`;
                  const isOpen = openItems.has(itemId);

                  return (
                    <div key={faqIndex} className="px-6">
                      <button
                        onClick={() => toggleItem(itemId)}
                        className="w-full py-4 flex items-start justify-between text-left gap-4"
                      >
                        <span className="font-medium text-gray-800">{faq.question}</span>
                        <span className="flex-shrink-0 mt-1">
                          {isOpen ? (
                            <ChevronUp className="w-5 h-5 text-sage-500" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-sage-500" />
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="pb-4 pr-10">
                          <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-12 bg-forest-50 rounded-2xl p-8 text-center">
          <h3 className="font-serif font-bold text-forest-700 text-xl mb-3">
            Still have questions?
          </h3>
          <p className="text-gray-600 mb-6">
            Can't find what you're looking for? Our support team is here to help!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="mailto:contact@likki.app"
              className="inline-flex items-center gap-2 bg-sage-600 text-white px-6 py-3 rounded-full font-medium hover:bg-sage-700 transition-colors"
            >
              Email Us
            </a>
            <a
              href="/"
              className="inline-flex items-center gap-2 bg-white text-forest-700 px-6 py-3 rounded-full font-medium border border-sage-200 hover:bg-sage-50 transition-colors"
            >
              Back to Shop
            </a>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Response time: Within 24 hours (Mon-Sat, 10am-6pm IST)
          </p>
        </div>
      </main>
    </div>
  );
}
