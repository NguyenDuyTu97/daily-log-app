"use client";

import { Button } from "./button";
import { Card } from "./card";
import { FieldError } from "./field-error";

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <FieldError>Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.</FieldError>
      <Button variant="secondary" icon="retry" onClick={onRetry}>
        Thử lại
      </Button>
    </Card>
  );
}
