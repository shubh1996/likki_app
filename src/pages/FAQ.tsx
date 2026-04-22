import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp, Truck, CreditCard, RotateCcw, Gift, Package } from 'lucide-react';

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
      title: 'About Our Products',
      icon: <Package className="w-5 h-5 text-terracotta-500" />,
      faqs: [
        {
          question: 'What kinds of products do you sell?',
          answer: 'We offer a curated selection of quality products across various categories. Each item is carefully selected to meet our quality standards.'
        },
        {
          question: 'Are the product photos accurate?',
          answer: 'We strive to photograph our products as accurately as possible. However, slight color variations may occur due to different screen settings.'
        },
        {
          question: 'Can I customize my order?',
          answer: 'Yes! We offer customization options and add-on accessories for many products. Please contact us at contact@likki.app with your requirements.'
        },
        {
          question: 'Are your products in stock?',
          answer: 'In-stock status is shown on each product page. If an item is out of stock, you can contact us to be notified when it is available again.'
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
          answer: 'Absolutely! We use bank-grade encryption for all transactions. Your payment details are never stored on our servers.'
        },
        {
          question: 'Will I receive a receipt?',
          answer: 'Yes! A receipt is sent to you after successful payment.'
        },
        {
          question: 'Can I cancel my order after placing it?',
          answer: 'Orders can be cancelled within 2 hours of placement if they have not entered processing. After that, please contact our support team and we will do our best to assist.'
        }
      ]
    },
    {
      title: 'Shipping & Delivery',
      icon: <Truck className="w-5 h-5 text-sage-600" />,
      faqs: [
        {
          question: 'Where do you deliver?',
          answer: 'We currently deliver across India. We are working on expanding internationally.'
        },
        {
          question: 'How long does delivery take?',
          answer: 'Orders are processed within 2-3 business days. Delivery typically takes 5-7 business days depending on your location.'
        },
        {
          question: 'How can I track my order?',
          answer: 'Once your order is shipped, you will receive a tracking number via SMS and email.'
        },
        {
          question: 'What if my package arrives damaged?',
          answer: 'Please take photos and contact us within 24 hours. We will arrange a replacement or refund promptly.'
        }
      ]
    },
    {
      title: 'Returns & Refunds',
      icon: <RotateCcw className="w-5 h-5 text-terracotta-500" />,
      faqs: [
        {
          question: 'What is your return policy?',
          answer: 'We offer a 3-day return policy from the date of delivery. Products must be unused, in original packaging, and in the same condition as received.'
        },
        {
          question: 'How do I initiate a return?',
          answer: 'Email us at contact@likki.app with your order number, reason for return, and photos of the product. Our team will guide you within 24 hours.'
        },
        {
          question: 'When will I receive my refund?',
          answer: 'Once your return passes quality inspection, refunds are processed within 7-10 business days to your original payment method.'
        },
        {
          question: 'Are there any non-returnable items?',
          answer: 'Customized or personalized orders cannot be returned unless they arrive defective.'
        }
      ]
    },
    {
      title: 'Gifting',
      icon: <Gift className="w-5 h-5 text-terracotta-400" />,
      faqs: [
        {
          question: 'Can I send an order as a gift?',
          answer: 'Absolutely! You can add a gift message at checkout and we will include a gift card with your personal note.'
        },
        {
          question: 'Do you offer gift wrapping?',
          answer: 'Yes! Premium gift wrapping is available as an add-on option at checkout.'
        },
        {
          question: 'Can I schedule delivery for a specific date?',
          answer: 'Please place your order 7-10 days before the desired date to ensure timely delivery.'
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
            Find answers to common questions about our products, ordering, shipping, returns, and more.
          </p>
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
