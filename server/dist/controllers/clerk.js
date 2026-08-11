"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const webhooks_1 = require("@clerk/express/webhooks");
const prisma_1 = require("../configs/prisma");
const Sentry = __importStar(require("@sentry/node"));
const clerkWebhooks = async (req, res) => {
    try {
        const evt = await (0, webhooks_1.verifyWebhook)(req);
        const type = evt.type;
        const data = evt.data ?? evt.Data ?? evt.body?.data;
        const Data = evt.Data ?? evt.data ?? evt.body?.Data;
        switch (type) {
            case "user.created": {
                await prisma_1.prisma.user.create({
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
                await prisma_1.prisma.user.update({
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
                await prisma_1.prisma.user.delete({
                    where: { id: data?.id },
                });
                break;
            }
            default: {
                if ((Data?.charge_type === "recurring" || Data?.charge_type === "checkout") &&
                    Data?.status === "paid") {
                    const creditsByPlan = { pro: 80, premium: 240 };
                    const clerkUserId = data?.payer?.user_id;
                    const planId = Data?.subscription_items?.[0]?.plan?.slug;
                    if (planId !== "pro" && planId !== "premium") {
                        return res.status(400).json({ message: "Invalid plan" });
                    }
                    await prisma_1.prisma.user.update({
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
    }
    catch (error) {
        console.error("Clerk webhook error:", error);
        Sentry.captureException(error);
        return res.status(500).json({ message: error?.message ?? "Webhook handling failed" });
    }
};
exports.default = clerkWebhooks;
