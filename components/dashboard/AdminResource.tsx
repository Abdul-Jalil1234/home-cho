"use client";

import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { ADMIN_RESOURCES } from "@/lib/fields";
import ResourceManager from "./ResourceManager";
import { smallButton } from "./ui";

export default function AdminResource({ name }: { name: string }) {
  return (
    <ResourceManager
      key={name}
      base="/api/admin"
      name={name}
      resource={ADMIN_RESOURCES[name]}
      rowExtra={
        name === "dishes"
          ? (item, reload) => (
              <button
                type="button"
                className={smallButton}
                onClick={() =>
                  api(`/api/admin/dishes/${item._id}/availability`, "POST", { available: item.available === false })
                    .then(reload)
                    .catch((e: Error) => toast.error(e.message))
                }
              >
                {item.available === false ? "Mark available" : "Mark sold out"}
              </button>
            )
          : undefined
      }
    />
  );
}
