import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: ["_intermart/**", ".next/**", "next-env.d.ts", "components/ui/**"] },
  ...next,
  ...typescript,
  {
    rules: {
      "@next/next/no-img-element": "off",
      "react/no-unescaped-entities": "off",
      "react-hooks/exhaustive-deps": "off",
      // Loading device state and server data inside effects is intentional here.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default config;
