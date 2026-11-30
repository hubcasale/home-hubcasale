/**
 * Registrazione degli elementi interni delle schede (editor, pezzi della scheda).
 *
 * Durante il trasloco la vecchia risorsa di una scheda può essere ancora installata e
 * aver già registrato gli stessi nomi: in quel caso si tiene quello che c'è invece di
 * fallire (customElements.define lancia un errore se il nome è già preso).
 */
export function defineOnce(tag: string, ctor: CustomElementConstructor, registry: Pick<CustomElementRegistry, "get" | "define"> = customElements): void {
  if (!registry.get(tag)) registry.define(tag, ctor);
}

/** Come `@customElement` di Lit, ma non fallisce se il nome è già registrato. */
export const customElementOnce =
  (tag: string) =>
  (ctor: CustomElementConstructor): void =>
    defineOnce(tag, ctor);
