## Reglas de UI y Diseño

### Identidad visual (SaaS moderno tipo Shopify / Linear, NO CRUD administrativo)

- **Jerarquía y respiración:** Layouts amplios con mucho aire (`max-w-7xl mx-auto`, `gap-6` o `gap-8`, `p-6` en cards). Nunca apilar elementos pegados.
- **Superficies y profundidad:** Lienzo general en `bg-muted/40` con cards en `bg-card`, bordes finos (`border-border/60`), esquinas generosas (`rounded-2xl` en contenedores principales, `rounded-xl` en internos) y sombras suaves (`shadow-xs` / `shadow-sm`). En hover de cards interactivas, usar transiciones sutiles (`transition-all hover:shadow-md hover:border-border`).
- **Color con intención (sin arcoíris):** Base neutra limpia, pero **sí usar el color primario (`bg-primary`, `text-primary`, `bg-primary/10`)** para destacar el CTA principal de cada vista, íconos de KPIs, estados activos y barras/líneas de gráficos. Estados y métricas siguen usando `TONES` de `lib/semantic-colors.ts`.
- **Tipografía con contraste marcado:** Títulos de página grandes (`text-2xl font-semibold tracking-tight`), números de KPIs protagonistas (`text-3xl font-bold tabular-nums tracking-tight`), y etiquetas/subtítulos suaves (`text-sm text-muted-foreground`).

### Patrones de componentes (visual-first)

- **Cero pantallas tipo Excel:** Reservar `SalesTable` exclusivamente para el historial de ventas. Para **vendings, productos y planogramas**, usar siempre grillas de cards (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` o `CatalogGrid`) con foto protagonista (`aspect-square` o `aspect-4/3` con `object-cover rounded-xl`), badge de estado arriba a la derecha y métricas clave abajo.
- **KPIs con contexto:** Abrir el resumen y las vistas clave con una fila de 3-4 cards de métricas: ícono encerrado en pill suave (`p-2.5 rounded-xl bg-primary/10 text-primary`), valor grande con `tabular-nums` y un subtexto comparativo o aclaratorio (ej. _"en los últimos 7 días"_).
- **Gráficos SVG limpios:** Sin grillas pesadas ni bordes duros; usar áreas con gradiente suave (`linearGradient` con opacidad del `primary`), líneas redondeadas (`strokeLinecap="round"`), tooltips claros al hacer hover y ejes minimalistas.
- **Estados vacíos amigables:** Ícono grande dentro de un círculo suave (`bg-muted`), título claro, 1 línea explicando el beneficio y un `Button` primario directo a la acción.
- **Microcopy cercano (español Argentina):** Hablarle al dueño del local, no a un operador (_"Tus máquinas"_, _"Tu catálogo"_, _"Ventas de hoy"_, _"Agregar producto"_). Dinero con `formatCurrency` y fechas con `lib/format.ts`.

### Reglas técnicas de implementación

- **Shadcn sobre Base UI (`components/ui`):** Usar siempre el prop `render` en triggers/botones compuestos — **nunca `asChild`**. No modificar primitivos de `components/ui` salvo textos visibles.
- **Filtros:** Usar siempre `components/ui/filters` (`FilterSearch`, `FilterCombobox`, `FilterSort`, `FilterPeriod`) atados a la URL. Prohibido `<select>` o `<input type="date">` nativos.
- **Estilos:** Usar clases utilitarias de Tailwind y tokens del tema (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `primary`). Evitar `style={}` y colores hex/rgb hardcodeados (salvo `defs`/`linearGradient` en SVGs usando `currentColor` o variables CSS).
- **Arquitectura:** Reutilizar `SalesTable`, `CatalogGrid` y `components/overview` antes de crear componentes nuevos. Rutas con `[id]` en `(portal)` y errores en `app/(portal)/error.tsx`. No instalar librerías externas sin consultar.
