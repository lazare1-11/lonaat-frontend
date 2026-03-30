"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/contexts/ToastContext";
import { Check, Crown, Zap, Shield, Headphones, Star } from "lucide-react";
import { API_BASE_URL } from "@/config/api";

export default function PricingPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for getting started",
      icon: Star,
      features: [
        "Limited product access",
        "Basic AI usage (100 tokens/month)",
        "Community support",
        "Standard analytics"
      ],
      limitations: [
        "Up to 10 products",
        "Basic templates only",
        "No priority support"
      ],
      color: "from-gray-500 to-gray-600",
      buttonText: "Current Plan",
      planId: "free" as const,
      popular: false
    },
    {
      name: "Pro",
      price: "$19",
      period: "/month",
      description: "For serious affiliate marketers",
      icon: Crown,
      features: [
        "Unlimited product access",
        "Advanced AI automation",
        "Priority support",
        "Advanced analytics & insights",
        "Custom templates",
        "API access",
        "White-label reports"
      ],
      limitations: [],
      color: "from-primary to-secondary",
      buttonText: "Upgrade to Pro",
      planId: "pro" as const,
      popular: true
    }
  ];

  const handleUpgrade = async (planId: "free" | "pro") => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (user.plan === planId) {
      showSuccess("You're already on this plan!");
      return;
    }

    setLoading(planId);

    try {
      const token = localStorage.getItem('token');
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      if (!API_BASE_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
      const response = await fetch(`${API_BASE_URL}/api/payments/create-checkout-session`, {
        method: "POST",
        headers,
        body: JSON.stringify({ plan: planId }),
      });

      const data = await response.json();

      if (data.success) {
        if (planId === "free") {
          showSuccess("Downgraded to Free plan");
          router.push("/dashboard");
        } else if (data.url) {
          // Redirect to Stripe checkout
          window.location.href = data.url;
        }
      } else {
        showError(data.error || "Failed to process upgrade");
      }
    } catch (error) {
      console.error("Upgrade error:", error);
      showError("Failed to process upgrade");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-surface">
      {/* Header */}
      <div className="text-center py-16 px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-text mb-4">
          Choose Your Plan
        </h1>
        <p className="text-xl text-text/60 max-w-2xl mx-auto">
          Unlock the full potential of affiliate marketing with our premium features
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-8">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isCurrentPlan = user?.plan === plan.planId;
            const isLoading = loading === plan.planId;

            return (
              <div
                key={plan.planId}
                className={`
                  relative bg-surface rounded-2xl shadow-xl p-8 border-2 transition-all duration-300
                  ${plan.popular 
                    ? 'border-primary/50 hover:shadow-2xl hover:scale-[1.02]' 
                    : 'border-primary/20 hover:shadow-lg'
                  }
                `}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-full text-sm font-medium">
                      Most Popular
                    </div>
                  </div>
                )}

                <div className="text-center mb-8">
                  <div className={`w-16 h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-text mb-2">{plan.name}</h3>
                  <p className="text-text/60 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-text">{plan.price}</span>
                    <span className="text-text/60 ml-1">{plan.period}</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-text/80">{feature}</span>
                    </div>
                  ))}
                  
                  {plan.limitations.map((limitation, index) => (
                    <div key={index} className="flex items-center gap-3 opacity-60">
                      <div className="w-5 h-5 border border-text/30 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="w-2 h-0.5 bg-text/30"></span>
                      </div>
                      <span className="text-text/50 text-sm">{limitation}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleUpgrade(plan.planId)}
                  disabled={isCurrentPlan || isLoading}
                  className={`
                    w-full py-3 px-6 rounded-xl font-medium transition-all duration-300
                    ${isCurrentPlan
                      ? 'bg-surface border border-primary/30 text-text/50 cursor-not-allowed'
                      : plan.popular
                        ? `bg-gradient-to-r ${plan.color} text-white hover:shadow-lg transform hover:scale-[1.02]`
                        : 'bg-primary/10 text-primary hover:bg-primary/20'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Processing...
                    </span>
                  ) : isCurrentPlan ? (
                    "Current Plan"
                  ) : (
                    plan.buttonText
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison */}
        <div className="mt-16 bg-surface rounded-2xl shadow-lg p-8 border border-primary/10">
          <h2 className="text-2xl font-bold text-text mb-8 text-center">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary/20">
                  <th className="text-left py-4 px-4 text-text/80">Feature</th>
                  <th className="text-center py-4 px-4 text-text/80">Free</th>
                  <th className="text-center py-4 px-4 text-text/80">Pro</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-primary/10">
                  <td className="py-4 px-4 text-text">Products</td>
                  <td className="text-center py-4 px-4 text-text/60">Up to 10</td>
                  <td className="text-center py-4 px-4 text-primary">Unlimited</td>
                </tr>
                <tr className="border-b border-primary/10">
                  <td className="py-4 px-4 text-text">AI Tokens</td>
                  <td className="text-center py-4 px-4 text-text/60">100/month</td>
                  <td className="text-center py-4 px-4 text-primary">Unlimited</td>
                </tr>
                <tr className="border-b border-primary/10">
                  <td className="py-4 px-4 text-text">Support</td>
                  <td className="text-center py-4 px-4 text-text/60">Community</td>
                  <td className="text-center py-4 px-4 text-primary">Priority</td>
                </tr>
                <tr className="border-b border-primary/10">
                  <td className="py-4 px-4 text-text">Analytics</td>
                  <td className="text-center py-4 px-4 text-text/60">Basic</td>
                  <td className="text-center py-4 px-4 text-primary">Advanced</td>
                </tr>
                <tr className="border-b border-primary/10">
                  <td className="py-4 px-4 text-text">API Access</td>
                  <td className="text-center py-4 px-4 text-text/30">✕</td>
                  <td className="text-center py-4 px-4 text-primary">✓</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Custom Templates</td>
                  <td className="text-center py-4 px-4 text-text/30">✕</td>
                  <td className="text-center py-4 px-4 text-primary">✓</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-text mb-8">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div className="bg-surface rounded-xl p-6 border border-primary/10">
              <h3 className="font-semibold text-text mb-2">Can I change plans anytime?</h3>
              <p className="text-text/60">Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-primary/10">
              <h3 className="font-semibold text-text mb-2">What payment methods do you accept?</h3>
              <p className="text-text/60">We accept all major credit cards through Stripe, the industry leader in secure payments.</p>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-primary/10">
              <h3 className="font-semibold text-text mb-2">Is there a free trial?</h3>
              <p className="text-text/60">The Free plan is available to all users with no time limit. Upgrade to Pro when you're ready!</p>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-primary/10">
              <h3 className="font-semibold text-text mb-2">Can I cancel anytime?</h3>
              <p className="text-text/60">Yes, you can cancel your subscription at any time. No cancellation fees or hidden charges.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
