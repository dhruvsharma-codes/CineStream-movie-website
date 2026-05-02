import { Crown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useMovies } from '../context/MovieContext.jsx';
import { checkoutPlan, getPlans } from '../services/advancedApi.js';

export default function SubscriptionPanel({ compact = false }) {
  const { user } = useAuth();
  const { subscriptionPlan, subscribe } = useMovies();
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    getPlans().then((data) => setPlans(data.plans || []));
  }, []);

  const selectPlan = async (plan) => {
    await checkoutPlan({ plan, provider: 'dummy', userId: user?.id || 'demo-user' });
    subscribe(plan);
  };

  return (
    <section className={compact ? '' : 'mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8'}>
      <div className="rounded border border-white/10 bg-white/[0.04] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Crown size={22} className="text-amber-300" />
          <h2 className="text-xl font-black">Subscription</h2>
          <span className="ml-auto rounded bg-white/10 px-3 py-1 text-xs font-bold uppercase">
            {subscriptionPlan}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.map((plan) => (
            <button
              key={plan.id}
              onClick={() => selectPlan(plan.id)}
              className={`rounded border p-4 text-left transition ${
                subscriptionPlan === plan.id
                  ? 'border-brand bg-brand/15'
                  : 'border-white/10 bg-black/20 hover:bg-white/8'
              }`}
            >
              <p className="text-lg font-black">{plan.name}</p>
              <p className="mt-1 text-sm text-white/55">
                Rs {plan.price}/mo • {plan.quality} • {plan.screens} screen{plan.screens > 1 ? 's' : ''}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
