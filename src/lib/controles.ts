// Catálogo del módulo de Controles (pedidos de banquetes) — generado del Excel oficial.
export type ArticuloCat = { id: string; articulo: string };

export const EJECUTIVAS: string[] = ["Aury", "Daniela", "Delia", "Fátima", "Lucy", "Madelyn", "Sandy", "Siomara"];
export const SALONES_CTRL: string[] = ["El Dorado", "Reyes", "Jardín", "Zacapa", "Cobán", "Flores", "Las Naciones", "Naciones I-III", "Naciones IV-V", "Naciones VI", "Piedras Negras", "Piedras Negras I-II", "Piedras Negras III-IV", "Piedras Negras I", "Piedras Negras II", "Piedras Negras III", "Piedras Negras IV", "Xelajú", "Xelajú I-II", "Xelajú III-IV", "Xelajú I", "Xelajú II", "Xelajú III", "Xelajú IV"];
export const SERVICIOS: string[] = ["Desayuno", "Almuerzo", "Cena"];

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
    { id: "centro-n-11", articulo: "N-11" }
  ],
  mantel: [
    { id: "mantel-mantel-para-tipo-escuela-azul", articulo: "Mantel para tipo Escuela Azul" },
    { id: "mantel-mantel-para-tipo-escuela-blanco", articulo: "Mantel para tipo Escuela Blanco" },
    { id: "mantel-largo-blanco", articulo: "Largo Blanco" },
    { id: "mantel-redondo-blanco", articulo: "Redondo Blanco" },
    { id: "mantel-redondo-cafe", articulo: "Redondo Café" },
    { id: "mantel-redondo-plateado", articulo: "Redondo Plateado" },
    { id: "mantel-redondo-arena", articulo: "Redondo Arena" },
    { id: "mantel-redondo-verde-de-olivo", articulo: "Redondo Verde de Olivo" },
    { id: "mantel-redondo-gris-mate", articulo: "Redondo gris mate" },
    { id: "mantel-redondo-negro", articulo: "Redondo Negro" },
    { id: "mantel-redondo-rojo-tafeta", articulo: "Redondo rojo tafeta" },
    { id: "mantel-redondo-corinto", articulo: "Redondo corinto" },
    { id: "mantel-redondo-azul", articulo: "Redondo azul" },
    { id: "mantel-mantel-rosa-mexicano", articulo: "Mantel rosa mexicano" },
    { id: "mantel-mantel-rosado", articulo: "Mantel rosado" },
    { id: "mantel-mantel-celeste", articulo: "Mantel celeste" },
    { id: "mantel-mantel-lila", articulo: "Mantel lila" },
    { id: "mantel-mantel-azul-de-brin", articulo: "Mantel azul de brin" },
    { id: "mantel-mantel-plateado", articulo: "Mantel plateado" },
    { id: "mantel-mantel-arena-de-brin", articulo: "Mantel arena de brin" },
    { id: "mantel-mantel-blanco-de-lujo", articulo: "Mantel blanco de lujo" },
    { id: "mantel-mantel-cobrizo-de-gala", articulo: "Mantel cobrizo de gala" },
    { id: "mantel-mantel-gold-negro-con-dorado", articulo: "Mantel gold negro con dorado" },
    { id: "mantel-mantel-tipo-escuela-palo-rosa", articulo: "Mantel tipo escuela palo rosa" },
    { id: "mantel-mantel-arena-de-cuadros", articulo: "Mantel arena de cuadros" },
    { id: "mantel-mantel-moztaza", articulo: "Mantel moztaza" },
    { id: "mantel-mantel-arena-mate", articulo: "Mantel arena mate" },
    { id: "mantel-mantel-verde-botella", articulo: "Mantel verde Botella" },
    { id: "mantel-mantel-borgona", articulo: "Mantel Borgoña" }
  ],
  cubremantel: [
    { id: "cubremantel-rojo-navideno-nuevo", articulo: "Rojo Navideño nuevo" },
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
    { id: "cubremantel-turqueza-redondo", articulo: "Turqueza Redondo" },
    { id: "cubremantel-vintage-crema", articulo: "Vintage Crema" },
    { id: "cubremantel-vintage-blanco", articulo: "Vintage blanco" },
    { id: "cubremantel-vintage-dorado", articulo: "Vintage dorado" },
    { id: "cubremantel-vintage-ocre", articulo: "Vintage ocre" },
    { id: "cubremantel-caminos-de-cuadritos-negros", articulo: "Caminos de cuadritos negros" },
    { id: "cubremantel-caminos-de-color-rojo", articulo: "Caminos de color rojo" },
    { id: "cubremantel-camino-morado", articulo: "Camino morado" },
    { id: "cubremantel-camino-verde", articulo: "Camino verde" },
    { id: "cubremantel-camino-azul", articulo: "Camino azul" },
    { id: "cubremantel-morado-lila-organza", articulo: "Morado lila organza" },
    { id: "cubremantel-fucsia-acorrugado-redondo", articulo: "Fucsia acorrugado redondo" }
  ],
  silla: [
    { id: "silla-negra", articulo: "Negra" },
    { id: "silla-roja", articulo: "Roja" },
    { id: "silla-blanca-licra", articulo: "Blanca licra" },
    { id: "silla-funda-blanca-normal", articulo: "Funda Blanca normal" },
    { id: "silla-crema", articulo: "Crema" },
    { id: "silla-negra-con-franja", articulo: "Negra con franja" },
    { id: "silla-funda-beige-de-licras", articulo: "Funda Beige de licras" },
    { id: "silla-funda-azul-de-licra", articulo: "Funda Azul De Licra" },
    { id: "silla-funda-negra-de-licra", articulo: "Funda Negra De Licra" },
    { id: "silla-funda-arena-de-licra", articulo: "Funda Arena De Licra" },
    { id: "silla-sillas-chanel", articulo: "Sillas Chanel" }
  ],
  bajaplato: [
    { id: "bajaplato-dorado-nuevo-de-puntos", articulo: "Dorado nuevo de puntos" },
    { id: "bajaplato-dorado-de-lineas", articulo: "Dorado de líneas" },
    { id: "bajaplato-plateado", articulo: "Plateado" }
  ],
  servilleta: [
    { id: "servilleta-azul-marino", articulo: "Azul marino" },
    { id: "servilleta-azul-pavo", articulo: "Azul pavo" },
    { id: "servilleta-corintas", articulo: "Corintas" },
    { id: "servilleta-rojas", articulo: "Rojas" },
    { id: "servilleta-negras", articulo: "Negras" },
    { id: "servilleta-verde-botella", articulo: "Verde botella" },
    { id: "servilleta-blancas-recientes", articulo: "Blancas recientes" },
    { id: "servilleta-crema", articulo: "Crema" },
    { id: "servilleta-blanca-en-operacion", articulo: "blanca en operación" }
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
