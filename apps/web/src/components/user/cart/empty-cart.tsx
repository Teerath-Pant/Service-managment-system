import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";

const EmptyCart = () => (
  <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
    <div className="p-4 bg-slate-50 rounded-full">
      <ShoppingBag className="w-8 h-8" />
    </div>
    <p className="text-sm font-semibold">Your cart is empty</p>
    <Link to="/" hash="our-services" className="text-xs font-bold text-[#ff8c00] hover:text-orange-600">
      Browse services
    </Link>
  </div>
);

export default EmptyCart;