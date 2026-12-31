import type { SVGProps } from "react";
import {
  BookOpen,
  Car,
  House,
  PlugConnection,
  Smartphone,
  TShirt,
  Tag,
} from "@gravity-ui/icons";

type GravityIcon = (props: SVGProps<SVGSVGElement>) => React.JSX.Element;

const CATEGORY_ICON_RULES: Array<{ match: string[]; icon: GravityIcon }> = [
  { match: ["appliance", "kitchen", "washing"], icon: PlugConnection },
  { match: ["book"], icon: BookOpen },
  { match: ["electronic", "laptop", "phone", "mobile"], icon: Smartphone },
  { match: ["fashion", "cloth", "apparel", "shirt"], icon: TShirt },
  { match: ["furniture", "decor", "living"], icon: House },
  { match: ["vehicle", "car", "auto", "bike"], icon: Car },
];

export function getCategoryIcon(nameOrSlug?: string): GravityIcon {
  const key = (nameOrSlug || "").trim().toLowerCase();
  const matched = CATEGORY_ICON_RULES.find((rule) =>
    rule.match.some((term) => key.includes(term)),
  );
  return matched ? matched.icon : Tag;
}

export function CategoryIcon({
  name,
  className = "h-8 w-8",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = getCategoryIcon(name);
  return <Icon className={className} aria-hidden="true" />;
}
