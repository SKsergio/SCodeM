# Propuestas de paleta de color

Propuestas para renovar los colores de todo el sistema, en modo claro y oscuro. Todas usan **los nombres de variables que ya existen** en `src/css/variables.css`, así que para probar una basta con reemplazar los valores; no hay que tocar componentes.

## 1. Diagnóstico de la paleta actual

**Modo claro**
- El fondo (`--color-primary: #fafafa`) y las tarjetas (`--color-third: #F4F5F9`) son casi iguales, así que las tarjetas no se separan del fondo.
- Solo hay un tono de acento (verde azulado), sin un color que contraste.
- `--color-text-line` no está definida en modo claro (solo existe en `.dark_mode`).

**Modo oscuro**
- Mezcla de temperaturas: fondos azul marino, grises neutros (`#302f2f`, `#3f4041`) y bordes violáceos (`#4d4964`).
- `--color-text1` (texto secundario) es blanco puro, igual que el texto principal, así que no hay jerarquía.
- El texto principal `#fafafa` sobre casi negro deslumbra.
- Las superficies (`#0B0F1A`, `#101B2D`, `#161b2b`, `#181e2b`) no siguen una escala de profundidad.
- Los `--btn-*-soft` valen `#0B0F1A`, igual que el fondo, y quedan invisibles.
- `--color-shadows` es solo un color (`#0c0c0c`), no una sombra completa, y el `box-shadow` que la usa queda inválido.
- `--color-black-text` es casi negro, es decir, texto oscuro sobre fondo oscuro.

**General**
- El modo claro es verde azulado y el oscuro es índigo, así que la app parece otra al cambiar de tema.

## 2. Rol de cada variable

| Variable | Dónde se usa | Rol |
|---|---|---|
| `--color-primary` | fondo de `#app`, inputs, paneles | Fondo general |
| `--color-menu` | menú lateral | Superficie del menú |
| `--color-third` | tarjetas, contenedores (28 usos) | Superficie principal |
| `--color-fourth` | página activa, encabezado de tabla, bordes destacados | Color de marca |
| `--color-fifth` | `HeaderComponent`, botones de paginación | Barra de encabezado |
| `--color-sixth` | tablas, modales | Superficie secundaria |
| `--color-seventh` | sin uso activo | Superficie elevada |
| `--color-eight` | login, foco de inputs | Marca clara / acento |
| `--color-accent` | **nueva** | Acento llamativo (enlaces, badges, detalles) |
| `--color-seccundary` | bordes de selects | Borde de controles |
| `--color-lines` | divisores, bordes | Bordes |
| `--color-text-content` | texto general | Texto principal |
| `--color-text1` | subtítulos, etiquetas | Texto secundario |
| `--color-text-line` | encabezados de tabla, labels | Texto de énfasis |
| `--color-text-hover` | fondo al pasar el mouse | Hover |
| `--table-hover` | filas de tabla | Hover de tabla |

Variables definidas pero sin uso (se pueden eliminar en una limpieza posterior): `--color-black-text`, `--color-fourth2`, `--background-publications`, `--profile-content` y las variables `--modal-*`, `--texto-*`, `--backgound-input` y `--border-input` del modo oscuro.

## 3. Propuestas

### Opción A: Petróleo + coral (profesional, conserva la identidad actual)

Mantiene el verde azulado, pero más profundo, y suma un coral que destaca sin verse infantil. El coral se usa en detalles, no como fondo de botones con texto blanco (el contraste no alcanza).

| | Fondo | Superficie | Marca | Marca clara | Acento | Texto | Texto 2° | Bordes |
|---|---|---|---|---|---|---|---|---|
| Claro | `#F3F7F6` | `#FFFFFF` | `#0E4D4A` | `#14857C` | `#FF6B4A` | `#10201F` | `#5E706E` | `#DCE6E4` |
| Oscuro | `#0B1514` | `#111E1D` | `#1F7A72` | `#2BB5A8` | `#FF7A5C` | `#E6EEEC` | `#8FA5A2` | `#2A3D3B` |

```css
:root {
    --color-primary: #F3F7F6;
    --color-menu: #FFFFFF;
    --color-third: #FFFFFF;
    --color-fourth: #0E4D4A;
    --color-seccundary: #C9D6D4;
    --color-fifth: #164E4A;
    --color-sixth: #E6F0EE;
    --color-seventh: #2A6B66;
    --color-eight: #14857C;
    --color-accent: #FF6B4A;

    --color-text-content: #10201F;
    --color-text1: #5E706E;
    --color-text-line: #10201F;
    --color-text-hover: #E3EEEC;
    --color-lines: #DCE6E4;
    --inputs--colors: #10201F;

    --color-header-card: #E6F0EE;
    --table-hover: rgb(20 133 124 / .08);
    --color-shadows: 0 8px 24px -12px rgb(16 32 31 / .18);
    --scroll-color: #C5D3D1;
    --scroll-color-hover: #9DB1AE;
}

.dark_mode {
    --color-primary: #0B1514;
    --color-menu: #0F1B1A;
    --color-third: #111E1D;
    --color-fourth: #1F7A72;
    --color-seccundary: #2A3D3B;
    --color-fifth: #111E1D;
    --color-sixth: #172726;
    --color-seventh: #1E3130;
    --color-eight: #2BB5A8;
    --color-accent: #FF7A5C;

    --color-text-content: #E6EEEC;
    --color-text1: #8FA5A2;
    --color-text-line: #CFE0DD;
    --color-text-hover: #1E3130;
    --color-lines: #2A3D3B;
    --inputs--colors: #E6EEEC;
    --color-black-text: #E6EEEC;

    --color-header-card: #1E3130;
    --table-hover: rgb(43 181 168 / .10);
    --color-shadows: 0 8px 24px -12px rgb(0 0 0 / .6);
    --scroll-color: #2A3D3B;
    --scroll-color-hover: #3C5452;
}
```

### Opción B: Violeta eléctrico + lima (la más llamativa)

Estilo actual, en la línea de herramientas como Linear o Raycast. Continúa naturalmente el índigo del modo oscuro actual. La lima siempre lleva texto oscuro encima.

| | Fondo | Superficie | Marca | Marca clara | Acento | Texto | Texto 2° | Bordes |
|---|---|---|---|---|---|---|---|---|
| Claro | `#F6F5FB` | `#FFFFFF` | `#4B2BD6` | `#7C5CFF` | `#C6F432` | `#16131F` | `#6B6880` | `#E4E1EE` |
| Oscuro | `#0E0C16` | `#15121F` | `#6A4FE6` | `#8B6CFF` | `#C6F432` | `#ECEAF4` | `#9A95B0` | `#332D48` |

```css
:root {
    --color-primary: #F6F5FB;
    --color-menu: #FFFFFF;
    --color-third: #FFFFFF;
    --color-fourth: #4B2BD6;
    --color-seccundary: #D4D0E3;
    --color-fifth: #2E1F7A;
    --color-sixth: #EFECFA;
    --color-seventh: #6A4FE6;
    --color-eight: #7C5CFF;
    --color-accent: #C6F432;

    --color-text-content: #16131F;
    --color-text1: #6B6880;
    --color-text-line: #16131F;
    --color-text-hover: #ECE9F7;
    --color-lines: #E4E1EE;
    --inputs--colors: #16131F;

    --color-header-card: #EFECFA;
    --table-hover: rgb(124 92 255 / .08);
    --color-shadows: 0 8px 24px -12px rgb(22 19 31 / .15);
    --scroll-color: #CFCAE0;
    --scroll-color-hover: #A8A2BF;
}

.dark_mode {
    --color-primary: #0E0C16;
    --color-menu: #13111D;
    --color-third: #15121F;
    --color-fourth: #6A4FE6;
    --color-seccundary: #332D48;
    --color-fifth: #15121F;
    --color-sixth: #1C1829;
    --color-seventh: #252036;
    --color-eight: #8B6CFF;
    --color-accent: #C6F432;

    --color-text-content: #ECEAF4;
    --color-text1: #9A95B0;
    --color-text-line: #D9D5EA;
    --color-text-hover: #252036;
    --color-lines: #332D48;
    --inputs--colors: #ECEAF4;
    --color-black-text: #ECEAF4;

    --color-header-card: #252036;
    --table-hover: rgb(139 108 255 / .12);
    --color-shadows: 0 8px 24px -12px rgb(0 0 0 / .6);
    --scroll-color: #332D48;
    --scroll-color-hover: #463E61;
}
```

### Opción C: Azul medianoche + ámbar (la más sobria)

Institucional y elegante, con el ámbar como toque cálido. La más segura para un entorno académico formal.

| | Fondo | Superficie | Marca | Marca clara | Acento | Texto | Texto 2° | Bordes |
|---|---|---|---|---|---|---|---|---|
| Claro | `#F5F6FA` | `#FFFFFF` | `#1B2A4A` | `#3B5BA9` | `#F5A524` | `#0F172A` | `#64748B` | `#E2E8F0` |
| Oscuro | `#0A0F1C` | `#111A2C` | `#3B5BA9` | `#6B8BE0` | `#F5B544` | `#E5E7EB` | `#94A3B8` | `#2A3650` |

```css
:root {
    --color-primary: #F5F6FA;
    --color-menu: #FFFFFF;
    --color-third: #FFFFFF;
    --color-fourth: #1B2A4A;
    --color-seccundary: #CBD5E1;
    --color-fifth: #1B2A4A;
    --color-sixth: #EEF1F7;
    --color-seventh: #2C3E66;
    --color-eight: #3B5BA9;
    --color-accent: #F5A524;

    --color-text-content: #0F172A;
    --color-text1: #64748B;
    --color-text-line: #0F172A;
    --color-text-hover: #E8ECF4;
    --color-lines: #E2E8F0;
    --inputs--colors: #0F172A;

    --color-header-card: #EEF1F7;
    --table-hover: rgb(59 91 169 / .08);
    --color-shadows: 0 8px 24px -12px rgb(15 23 42 / .18);
    --scroll-color: #CBD5E1;
    --scroll-color-hover: #94A3B8;
}

.dark_mode {
    --color-primary: #0A0F1C;
    --color-menu: #0F1626;
    --color-third: #111A2C;
    --color-fourth: #3B5BA9;
    --color-seccundary: #2A3650;
    --color-fifth: #111A2C;
    --color-sixth: #172238;
    --color-seventh: #1E2B45;
    --color-eight: #6B8BE0;
    --color-accent: #F5B544;

    --color-text-content: #E5E7EB;
    --color-text1: #94A3B8;
    --color-text-line: #CBD5E1;
    --color-text-hover: #1E2B45;
    --color-lines: #2A3650;
    --inputs--colors: #E5E7EB;
    --color-black-text: #E5E7EB;

    --color-header-card: #1E2B45;
    --table-hover: rgb(107 139 224 / .12);
    --color-shadows: 0 8px 24px -12px rgb(0 0 0 / .6);
    --scroll-color: #2A3650;
    --scroll-color-hover: #3B4A6B;
}
```

### Opción D: Pizarra + teal (modo claro anterior)

Surge de las pruebas de A, B y C. Conserva el verde azulado que gustó en el modo oscuro de la opción A, pero sobre grises azulados (pizarra) en lugar de verdes. Usa el mismo color de marca en ambos modos, así que la app se reconoce igual en claro y en oscuro.

| | Fondo | Superficie | Marca | Marca clara | Acento | Texto | Texto 2° | Bordes |
|---|---|---|---|---|---|---|---|---|
| Claro | `#F4F6F8` | `#FFFFFF` | `#0F5F5A` | `#0F766E` | `#FF6B4A` | `#1E293B` | `#526173` | `#DDE3E9` |
| Oscuro | `#0E141B` | `#151E27` | `#0F7C74` | `#2DD4BF` | `#FF7A5C` | `#E2E8F0` | `#94A3B8` | `#2A3744` |

En modo claro, el texto secundario `#526173` tiene un contraste de aproximadamente 6.5:1 sobre blanco (el `#64748B` de la opción C ronda 4.7:1), para que las etiquetas y los subtítulos se lean bien. Los valores completos están en `src/css/variables.css`.

**Tipografía:** Plus Jakarta Sans para títulos y texto (`--font-v1` y `--font-v2`).

### Opción E: Obsidiana + menta (modo oscuro aplicado actualmente)

Paleta de referencia externa: obsidiana y verde marino profundo, con un menta brillante para llamadas a la acción y microinteracciones. Base: `#071014` `#0a1f24` `#0f3a3f` `#1c6b6a` `#b8f2e6`. Se aplica solo al modo oscuro; el modo claro sigue con la opción D.

| Rol | Variable | Color |
|---|---|---|
| Fondo | `--color-primary` | `#071014` |
| Superficies (tarjetas, menú, encabezado) | `--color-third`, `--color-menu`, `--color-fifth` | `#0A1F24` |
| Superficie secundaria (derivado) | `--color-sixth` | `#0D2A30` |
| Superficie elevada / hover | `--color-seventh`, `--color-header-card`, `--color-text-hover` | `#0F3A3F` |
| Bordes (derivado) | `--color-lines`, `--color-seccundary` | `#164A4E` |
| Marca | `--color-fourth` | `#1C6B6A` |
| Menta (foco, enlaces, acento) | `--color-eight`, `--color-accent` | `#B8F2E6` |
| Texto / texto secundario (derivados) | `--color-text-content`, `--color-text1` | `#E3F2EF` / `#8FB3AE` |

El menta es muy claro: no lleva texto blanco encima. Por eso los degradados del login van de `--color-fourth` a `--color-seventh`, el botón de filtro usa `--color-fourth`, y la opción seleccionada de los selects usa `--color-seventh` al pasar el mouse. Siguiendo la recomendación de la paleta, el menta se usa en menos del 10% de la interfaz: foco, enlaces y detalles.

### Opción F: Medianoche editorial (modo oscuro aplicado actualmente)

Paleta de referencia externa: azules medianoche suaves y grises entintados, con un azul grisáceo claro para la legibilidad. Base: `#0b0f1a` `#111a2e` `#1b2a41` `#2f3e56` `#c8d3e0`. Pensada para tableros y tablas de datos. Se aplica solo al modo oscuro.

| Rol | Variable | Color |
|---|---|---|
| Fondo | `--color-primary` | `#0B0F1A` |
| Superficies (tarjetas, menú, encabezado) | `--color-third`, `--color-menu`, `--color-fifth` | `#111A2E` |
| Superficie secundaria (derivado) | `--color-sixth` | `#162238` |
| Superficie elevada / hover | `--color-seventh`, `--color-header-card`, `--color-text-hover` | `#1B2A41` |
| Marca y bordes de controles | `--color-fourth`, `--color-seccundary` | `#2F3E56` |
| Bordes (derivado) | `--color-lines` | `#263449` |
| Azul grisáceo claro (texto, foco, enlaces) | `--color-text-content`, `--color-eight` | `#C8D3E0` |
| Texto de énfasis (derivado) | `--color-text-line` | `#E6ECF3` |
| Texto secundario (derivado) | `--color-text1` | `#8391A7` |
| Acento cálido: cobre apagado (sugerido por la paleta, para alertas) | `--color-accent` | `#C7865B` |

Es una paleta casi monocromática: la marca (`#2F3E56`) es un azul grisáceo, no un color saturado. El tono más claro se reserva para el texto y los datos clave, y el cobre se usa solo como acento puntual.

### Opción G: Galería / archivo (modo claro aplicado actualmente)

Paleta elegante y apagada: piedra, papel de archivo y luz suave de galería (`#F7F5F0`, `#E7E2D7`, `#D6CFC2`, `#C9D2D6`, `#B8C3C9`). Como todos esos tonos son claros, la marca es un pizarra tinta (`#2F3B42`) derivado del gris azulado de la paleta, con texto casi negro y un único acento metálico (bronce).

| Rol | Variable | Valor |
|---|---|---|
| Fondo (papel) | `--color-primary` | `#F7F5F0` |
| Menú e inputs | `--color-menu` | `#FCFBF8` |
| Tarjetas | `--color-third` | `#FDFCFA` |
| Superficie secundaria | `--color-sixth` | `#EFEBE3` |
| Hover menú, cabecera de tarjeta, líneas | `--color-text-hover`, `--color-header-card`, `--color-lines` | `#E7E2D7` |
| Bordes de inputs, scroll | `--color-seccundary`, `--scroll-color` | `#D6CFC2` |
| Hover de tabla, scroll hover | `--table-hover`, `--scroll-color-hover` | `#B8C3C9` (22 %) / `#B8C3C9` |
| Marca (encabezados, tabla, botones) | `--color-fourth`, `--color-fifth` | `#2F3B42` |
| Marca secundaria (degradados) | `--color-seventh` | `#4A5A63` |
| Bronce (foco, enlaces) | `--color-eight` | `#7E6038` |
| Acento latón | `--color-accent` | `#A8804F` |
| Texto | `--color-text-content` | `#23272A` |
| Texto secundario | `--color-text1` | `#5F6468` |

Contrastes: blanco sobre `#2F3B42` ≈ 11.5:1; bronce `#7E6038` sobre el fondo ≈ 5.3:1; texto secundario sobre el fondo ≈ 5.6:1.

## 4. Corrección común a todas las opciones

Los botones suaves del modo oscuro hoy son iguales al fondo. Con cualquier opción, en `.dark_mode` conviene usar transparencias del color del botón:

```css
.dark_mode {
    --btn-primary-soft: rgb(79 70 229 / .15);
    --btn-danger-soft: rgb(220 38 38 / .15);
    --btn-warning-soft: rgb(217 119 6 / .15);
    --btn-success-soft: rgb(22 163 74 / .15);
}
```

## 5. Cómo probar una opción

1. En `src/css/variables.css`, reemplaza los valores de `:root` y de `.dark_mode` por los de la opción elegida. Las variables que no aparecen en el bloque (fuentes, tamaños, colores de botones de acción) se quedan igual.
2. Agrega la corrección de la sección 4 dentro de `.dark_mode`.
3. Revisa como mínimo: el login, el menú lateral, una tabla con paginación, un modal de crear/editar y el encabezado (`HeaderComponent`), en ambos modos.

## 6. Recomendación

- **Opción A** si se quiere mejorar sin cambiar la identidad actual.
- **Opción B** si se busca algo que salga de lo común y llame la atención. Es la que mejor continúa el modo oscuro actual.
- **Opción C** si se prioriza una imagen sobria e institucional.
