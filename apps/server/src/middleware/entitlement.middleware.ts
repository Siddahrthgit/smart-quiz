import { Request, Response, NextFunction } from "express";
import { hasActiveEntitlement, getUserEntitlement } from "../data/payments.store";

export function requireActiveIIAEntitlement(req: Request, res: Response, next: NextFunction) {
  const userId = (req as Request & { user?: { id?: string } }).user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  if (!hasActiveEntitlement(userId)) {
    const entitlement = getUserEntitlement(userId);
    return res.status(402).json({
      code: "IIA_SUBSCRIPTION_REQUIRED",
      message: "An active Dia Pro entitlement is required for this capability. The proposed plan is NPR 500 for 30 days, but checkout is currently disabled pending payment and entitlement verification.",
      expiresAt: entitlement?.expiresAt || null,
      checkoutUrl: "/business/review",
    });
  }
  return next();
}
