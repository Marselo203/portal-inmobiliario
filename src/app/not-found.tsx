import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { MessagePage } from "@/components/ui/message-page";

export default function NotFound() {
  return (
    <MessagePage title="No encontramos esta página" description="Es posible que la propiedad ya no esté disponible.">
      <Link href="/" className={buttonStyles()}>
        Ver propiedades
      </Link>
    </MessagePage>
  );
}
