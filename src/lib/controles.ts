// Catálogo del módulo de Controles (pedidos de banquetes) — generado del Excel oficial.
export type ArticuloCat = { id: string; articulo: string };

export const EJECUTIVAS: string[] = ["Aury", "Daniela", "Delia", "Fátima", "Lucy", "Madelyn", "Sandy", "Siomara"];
export const SALONES_CTRL: string[] = ["El Dorado", "Reyes", "Jardín", "Zacapa", "Cobán", "Flores", "Las Naciones", "Naciones I-III", "Naciones IV-V", "Naciones VI", "Piedras Negras", "Piedras Negras I-II", "Piedras Negras III-IV", "Piedras Negras I", "Piedras Negras II", "Piedras Negras III", "Piedras Negras IV", "Xelajú", "Xelajú I-II", "Xelajú III-IV", "Xelajú I", "Xelajú II", "Xelajú III", "Xelajú IV", "Domicilio"];
export const SERVICIOS: string[] = ["Desayuno", "Almuerzo", "Cena", "Domicilio"];

export const CATALOGO: Record<string, ArticuloCat[]> = {
  centro: [
    { id: "centro-n-1", articulo: "N-1" },
    { id: "centro-n-2", articulo: "N-2" },
    { id: "centro-n-3", articulo: "N-3" },
    { id: "centro-n-4", articulo: "N-4" },
    { id: "centro-n-5", articulo: "N-5" },
    { id: "centro-n-6", articulo: "N-6" },
    { id: "centro-n-7", articulo: "N-7" },
    { id: "centro-n-8", articulo: "N-8" },
    { id: "centro-n-9", articulo: "N-9" },
    { id: "centro-n-10", articulo: "N-10" },
    { id: "centro-n-11", articulo: "N-11" },
    { id: "centro-flor-codigo-1", articulo: "Flor · Código 1" },
    { id: "centro-flor-codigo-2", articulo: "Flor · Código 2" },
    { id: "centro-flor-codigo-3", articulo: "Flor · Código 3" },
    { id: "centro-flor-codigo-4", articulo: "Flor · Código 4" },
    { id: "centro-flor-codigo-5", articulo: "Flor · Código 5" },
    { id: "centro-flor-codigo-6", articulo: "Flor · Código 6" },
    { id: "centro-flor-codigo-7", articulo: "Flor · Código 7" },
    { id: "centro-flor-codigo-8", articulo: "Flor · Código 8" },
    { id: "centro-flor-codigo-9", articulo: "Flor · Código 9" },
    { id: "centro-flor-codigo-10", articulo: "Flor · Código 10" },
    { id: "centro-flor-codigo-11", articulo: "Flor · Código 11" },
    { id: "centro-flor-codigo-12", articulo: "Flor · Código 12" },
    { id: "centro-flor-codigo-13", articulo: "Flor · Código 13" },
    { id: "centro-flor-codigo-14", articulo: "Flor · Código 14" },
    { id: "centro-flor-codigo-15", articulo: "Flor · Código 15" },
    { id: "centro-flor-codigo-16", articulo: "Flor · Código 16" },
    { id: "centro-flor-codigo-17", articulo: "Flor · Código 17" },
    { id: "centro-flor-codigo-18", articulo: "Flor · Código 18" },
    { id: "centro-flor-codigo-19", articulo: "Flor · Código 19" }
  ],
  mantel: [
    { id: "mantel-tipo-escuela-azul", articulo: "Tipo Escuela Azul" },
    { id: "mantel-tipo-escuela-blanco", articulo: "Tipo Escuela Blanco" },
    { id: "mantel-largo-blanco", articulo: "Largo Blanco" },
    { id: "mantel-redondo-blanco", articulo: "Redondo Blanco" },
    { id: "mantel-redondo-cafe", articulo: "Redondo Café" },
    { id: "mantel-plateado-satinado-antiguo", articulo: "Plateado satinado (antiguo)" },
    { id: "mantel-redondo-arena-reciente", articulo: "Redondo Arena reciente" },
    { id: "mantel-redondo-verde-de-olivo", articulo: "Redondo Verde de Olivo" },
    { id: "mantel-redondo-gris-mate", articulo: "Redondo gris mate" },
    { id: "mantel-redondo-negro", articulo: "Redondo Negro" },
    { id: "mantel-redondo-rojo-tafeta", articulo: "Redondo rojo tafeta" },
    { id: "mantel-redondo-corinto", articulo: "Redondo corinto" },
    { id: "mantel-redondo-azul-reciente", articulo: "Redondo azul reciente" },
    { id: "mantel-rosa-mexicano", articulo: "Rosa mexicano" },
    { id: "mantel-rosado", articulo: "Rosado" },
    { id: "mantel-celeste", articulo: "Celeste" },
    { id: "mantel-lila", articulo: "Lila" },
    { id: "mantel-azul-de-brin", articulo: "Azul de brin" },
    { id: "mantel-plateado-de-brin", articulo: "Plateado de brin" },
    { id: "mantel-arena-de-brin", articulo: "Arena de brin" },
    { id: "mantel-blanco-de-lujo", articulo: "Blanco de lujo" },
    { id: "mantel-cobrizo-de-gala", articulo: "Cobrizo de gala" },
    { id: "mantel-gold-negro-con-dorado", articulo: "Gold negro con dorado" },
    { id: "mantel-tipo-escuela-palo-rosa", articulo: "Tipo escuela palo rosa" },
    { id: "mantel-arena-de-cuadros", articulo: "Arena de cuadros" },
    { id: "mantel-mostaza", articulo: "Mostaza" },
    { id: "mantel-verde-botella", articulo: "Verde botella" },
    { id: "mantel-borgona", articulo: "Borgoña" },
    { id: "mantel-blanco-liso-nuevo-largo", articulo: "Blanco liso nuevo largo" }
  ],
  cubremantel: [
    { id: "cubremantel-organza-ocre", articulo: "Organza ocre" },
    { id: "cubremantel-rojo-navideno-nuevo", articulo: "Rojo navideño nuevo" },
    { id: "cubremantel-dorado-de-lujo", articulo: "Dorado de Lujo" },
    { id: "cubremantel-azul-de-lujo", articulo: "Azul de Lujo" },
    { id: "cubremantel-verde-de-lujo", articulo: "Verde de Lujo" },
    { id: "cubremantel-azul-reversible", articulo: "Azul reversible" },
    { id: "cubremantel-naranja-de-lujo", articulo: "Naranja de Lujo" },
    { id: "cubremantel-dorado-de-hojas", articulo: "Dorado de Hojas" },
    { id: "cubremantel-dorado-de-gala", articulo: "Dorado de Gala" },
    { id: "cubremantel-azul-de-gala", articulo: "Azul de Gala" },
    { id: "cubremantel-crema-de-lujo", articulo: "Crema de Lujo" },
    { id: "cubremantel-gris-de-encaje", articulo: "Gris de Encaje" },
    { id: "cubremantel-cubre-de-brin-bordado", articulo: "Cubre de Brin bordado" },
    { id: "cubremantel-dorado-de-seda", articulo: "Dorado de Seda" },
    { id: "cubremantel-blanco-de-lujo-de-cuadritos", articulo: "Blanco de lujo de cuadritos" },
    { id: "cubremantel-gris-reversible", articulo: "Gris Reversible" },
    { id: "cubremantel-azul-de-flores-redondo", articulo: "Azul de Flores Redondo" },
    { id: "cubremantel-coral-redondo", articulo: "Coral Redondo" },
    { id: "cubremantel-turquesa-redondo", articulo: "Turquesa Redondo" },
    { id: "cubremantel-vintage-crema", articulo: "Vintage Crema" },
    { id: "cubremantel-vintage-blanco", articulo: "Vintage Blanco" },
    { id: "cubremantel-vintage-dorado", articulo: "Vintage Dorado" },
    { id: "cubremantel-camino-de-cuadritos-negros", articulo: "Camino de cuadritos negros" },
    { id: "cubremantel-camino-color-rojo", articulo: "Camino color rojo" },
    { id: "cubremantel-camino-morado", articulo: "Camino morado" },
    { id: "cubremantel-camino-verde", articulo: "Camino verde" },
    { id: "cubremantel-camino-azul", articulo: "Camino azul" },
    { id: "cubremantel-morado-lila-organza", articulo: "Morado lila organza" },
    { id: "cubremantel-fucsia-acorrugado-redondo", articulo: "Fucsia acorrugado redondo" }
  ],
  silla: [
    { id: "silla-negra-de-paleton", articulo: "Negra de paletón" },
    { id: "silla-roja-de-paleton", articulo: "Roja de paletón" },
    { id: "silla-blanca-de-paleton", articulo: "Blanca de paletón" },
    { id: "silla-crema-de-paleton", articulo: "Crema de paletón" },
    { id: "silla-negra-con-franja", articulo: "Negra con franja" },
    { id: "silla-beige-de-licra", articulo: "Beige de licra" },
    { id: "silla-azul-de-licra", articulo: "Azul de licra" },
    { id: "silla-negra-de-licra", articulo: "Negra de licra" },
    { id: "silla-arena-de-licra", articulo: "Arena de licra" },
    { id: "silla-blanca-de-licra", articulo: "Blanca de licra" },
    { id: "silla-sillas-chanel", articulo: "Sillas chanel" }
  ],
  bajaplato: [
    { id: "bajaplato-dorado-nuevo-de-puntos", articulo: "Dorado nuevo de puntos" },
    { id: "bajaplato-dorado-de-lineas", articulo: "Dorado de líneas" },
    { id: "bajaplato-plateado", articulo: "Plateado" }
  ],
  servilleta: [
    { id: "servilleta-azul-marino", articulo: "Azul marino" },
    { id: "servilleta-azul-pavo", articulo: "Azul pavo" },
    { id: "servilleta-corinta", articulo: "Corinta" },
    { id: "servilleta-roja", articulo: "Roja" },
    { id: "servilleta-negra", articulo: "Negra" },
    { id: "servilleta-verde-botella", articulo: "Verde botella" },
    { id: "servilleta-blanca", articulo: "Blanca" },
    { id: "servilleta-crema", articulo: "Crema" }
  ],
};

// Mapa id -> nombre de artículo, para mostrar en tablas
export const ARTICULO_NOMBRE: Record<string, string> = Object.fromEntries(
  Object.values(CATALOGO).flat().map((a) => [a.id, a.articulo])
);

export const CAT_LABEL: Record<string, string> = {
  centro: "Centro navideño", mantel: "Mantel", cubremantel: "Cubremantel",
  silla: "Sillas / fundas", bajaplato: "Baja plato", servilleta: "Servilletas",
};

// Meses y año en curso. Se trabaja sobre el año actual.
export const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const ANIO_ACTUAL = new Date().getFullYear();
// Fechas (YYYY-MM-DD) de un mes dado
export function fechasDelMes(anio: number, mes: number): string[] {
  const n = new Date(anio, mes + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) => `${anio}-${String(mes + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
}

export function semaforo(saldo: number): "ok" | "warn" | "bad" {
  if (saldo > 5) return "ok";
  if (saldo >= 1) return "warn";
  return "bad";
}
