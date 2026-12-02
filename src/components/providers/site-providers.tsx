"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

import { ProductDialogProvider } from "@/components/product/product-dialog";
import { CartProvider } from "@/components/providers/cart-provider";
import { IntroProvider } from "@/components/providers/intro-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";

export function SiteProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider>
        <SmoothScroll>
          <CartProvider>
            <ProductDialogProvider>
              {children}
              <Toaster position="bottom-center" />
            </ProductDialogProvider>
          </CartProvider>
        </SmoothScroll>
      </IntroProvider>
    </MotionConfig>
  );
}
