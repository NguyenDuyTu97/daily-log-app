"use client";

import { LoadError } from "@/components/load-error";

export default function AppError() {
  return <LoadError onRetry={() => window.location.reload()} />;
}
