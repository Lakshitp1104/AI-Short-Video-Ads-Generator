import { Request, Response } from "express";
import { verifyWebhook } from "@clerk/express/webhooks";
import { prisma } from "../configs/prisma";
import * as Sentry from "@sentry/node"


const clerkWebhooks = async (req: Request, res: Response) => {
  try {
    const evt: any = await verifyWebhook(req);
    const type = evt.type;
    const data = evt.data ?? evt.Data ?? evt.body?.data;
    const Data = evt.Data ?? evt.data ?? evt.body?.Data;

    switch (type) {
      case "user.created": {
        await prisma.user.create({
          data: {
            id: data?.id,
            email: data?.email_addresse?.[0]?.email_addresse,
            name: `${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim(),
            image: data?.image_url,
          },
        });
        break;
      }

      case "user.update":
      case "user.updated": {
        await prisma.user.update({
          where: {
            id: data?.id,
          },
          data: {
            email: data?.email_addresse?.[0]?.email_addresse,
            name: `${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim(),
            image: data?.image_url,
          },
        });
        break;
      }

      case "user.deleted": {
        await prisma.user.delete({
          where: { id: data?.id },
        });
        break;
      }

      default: {
        if (
          (Data?.charge_type === "recurring" || Data?.charge_type === "checkout") &&
          Data?.status === "paid"
        ) {
          const creditsByPlan = { pro: 80, premium: 240 } as const;
          type PlanSlug = keyof typeof creditsByPlan;
          const clerkUserId = data?.payer?.user_id;
          const planId = Data?.subscription_items?.[0]?.plan?.slug as PlanSlug | undefined;

          if (planId !== "pro" && planId !== "premium") {
            return res.status(400).json({ message: "Invalid plan" });
          }

          await prisma.user.update({
            where: { id: clerkUserId },
            data: {
              credits: { increment: creditsByPlan[planId] },
            },
          });
        }
        break;
      }
    }

    return res.sendStatus(200);
  } catch (error: any) {
    console.error("Clerk webhook error:", error);
    Sentry.captureException(error);
    return res.status(500).json({ message: error?.message ?? "Webhook handling failed" });
  }
};

export default clerkWebhooks;
