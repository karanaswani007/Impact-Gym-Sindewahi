import { joinLink } from "@/lib/gym/format";

export function WhatsAppButton({ whatsapp }: { whatsapp: string }) {
  return (
    <a
      href={joinLink(whatsapp)}
      target="_blank"
      rel="noreferrer"
      className="fixed right-4 bottom-4 z-40 flex items-center gap-3"
    >
      <span className="hidden rounded-full bg-graphite px-3 py-2 text-xs font-semibold text-fg shadow-lg sm:inline">
        Chat with us on WhatsApp
      </span>
      <span className="grid size-14 place-items-center rounded-full bg-whatsapp text-ink shadow-lg" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-7 fill-current">
          <path d="M20.5 3.5A11 11 0 0 0 2.1 16.7L1 23l6.5-1.1A11 11 0 0 0 20.5 3.5Zm-8.5 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-3.9.6.7-3.8-.2-.3A9.1 9.1 0 1 1 12 20.5Zm5-6.8c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5.2-.3a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.5 4 15 15 0 0 0 1.5.6 3.6 3.6 0 0 0 1.7.1 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3Z" />
        </svg>
      </span>
      <span className="sr-only">Chat with IMPACT UNISEX GYM on WhatsApp</span>
    </a>
  );
}
