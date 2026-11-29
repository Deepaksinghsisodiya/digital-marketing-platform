export interface GlobalCountryMeta {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  currencyCode: string;
  currencySymbol: string;
}

export const DEFAULT_GLOBAL_COUNTRIES: GlobalCountryMeta[] = [
  { code: "IN", name: "India", dialCode: "+91", flag: "🇮🇳", currencyCode: "INR", currencySymbol: "₹" },
  { code: "US", name: "United States", dialCode: "+1", flag: "🇺🇸", currencyCode: "USD", currencySymbol: "$" },
  { code: "GB", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧", currencyCode: "GBP", currencySymbol: "£" },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪", currencyCode: "AED", currencySymbol: "AED" },
  { code: "SG", name: "Singapore", dialCode: "+65", flag: "🇸🇬", currencyCode: "SGD", currencySymbol: "S$" },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦", currencyCode: "CAD", currencySymbol: "$" },
  { code: "AU", name: "Australia", dialCode: "+61", flag: "🇦🇺", currencyCode: "AUD", currencySymbol: "$" },
  { code: "DE", name: "Germany", dialCode: "+49", flag: "🇩🇪", currencyCode: "EUR", currencySymbol: "€" },
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷", currencyCode: "EUR", currencySymbol: "€" },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦", currencyCode: "SAR", currencySymbol: "﷼" },
  { code: "JP", name: "Japan", dialCode: "+81", flag: "🇯🇵", currencyCode: "JPY", currencySymbol: "¥" },
  { code: "MY", name: "Malaysia", dialCode: "+60", flag: "🇲🇾", currencyCode: "MYR", currencySymbol: "RM" },
  { code: "ID", name: "Indonesia", dialCode: "+62", flag: "🇮🇩", currencyCode: "IDR", currencySymbol: "Rp" },
  { code: "ZA", name: "South Africa", dialCode: "+27", flag: "🇿🇦", currencyCode: "ZAR", currencySymbol: "R" },
  { code: "NL", name: "Netherlands", dialCode: "+31", flag: "🇳🇱", currencyCode: "EUR", currencySymbol: "€" },
  { code: "CH", name: "Switzerland", dialCode: "+41", flag: "🇨🇭", currencyCode: "CHF", currencySymbol: "CHF" },
  { code: "BD", name: "Bangladesh", dialCode: "+880", flag: "🇧🇩", currencyCode: "BDT", currencySymbol: "৳" },
  { code: "PK", name: "Pakistan", dialCode: "+92", flag: "🇵🇰", currencyCode: "PKR", currencySymbol: "Rs" },
  { code: "NP", name: "Nepal", dialCode: "+977", flag: "🇳🇵", currencyCode: "NPR", currencySymbol: "रू" },
  { code: "LK", name: "Sri Lanka", dialCode: "+94", flag: "🇱🇰", currencyCode: "LKR", currencySymbol: "Rs" },
  { code: "BR", name: "Brazil", dialCode: "+55", flag: "🇧🇷", currencyCode: "BRL", currencySymbol: "R$" },
  { code: "MX", name: "Mexico", dialCode: "+52", flag: "🇲🇽", currencyCode: "MXN", currencySymbol: "$" },
  { code: "IT", name: "Italy", dialCode: "+39", flag: "🇮🇹", currencyCode: "EUR", currencySymbol: "€" },
  { code: "ES", name: "Spain", dialCode: "+34", flag: "🇪🇸", currencyCode: "EUR", currencySymbol: "€" },
  { code: "NZ", name: "New Zealand", dialCode: "+64", flag: "🇳🇿", currencyCode: "NZD", currencySymbol: "$" },
  { code: "IE", name: "Ireland", dialCode: "+353", flag: "🇮🇪", currencyCode: "EUR", currencySymbol: "€" },
];
