export function addCommas(n: string): string {
  const parts = n.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.join(".");
}

interface SplitPrice {
  integer: string;
  decimal: string;
}

export function formatPrice(
  value: number,
  options?: { split: boolean }
): string | SplitPrice {
  let formatted: string;
  if (value >= 1) {
    formatted = "$" + addCommas(value.toFixed(2));
  } else {
    const decimals = value < 0.01 ? 4 : 2;
    formatted = "$" + value.toFixed(decimals);
  }

  if (options?.split) {
    const dotIndex = formatted.lastIndexOf(".");
    return {
      integer: formatted.slice(0, dotIndex),
      decimal: formatted.slice(dotIndex),
    };
  }
  return formatted;
}

export function formatPercentage(value: number): string {
  const prefix = value >= 0 ? "+" : "";
  return `${prefix}${value.toFixed(2)}%`;
}

export function timeAgo(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
