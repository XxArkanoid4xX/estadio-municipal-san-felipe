# Estadio Municipal de San Felipe · Seat View

Explorador 3D independiente del recinto de avenida Maipú, sede de Unión San Felipe. Permite elegir una localidad del modelo, mirar la cancha desde esa posición y alternar entre dos perspectivas.

## Uso

1. Explora las vistas general, aérea, exterior o a nivel de cancha. Arrastra para girar, usa la rueda o pellizca para acercar y elige iluminación de día o noche.
2. Abre el plano y elige tribuna, sector, fila y localidad. Puedes buscar un código referencial como `V-B01-F05-A07`. La búsqueda admite espacios, guiones y mayúsculas.
3. Pulsa **Ver desde esta ubicación**. La cámara toma como origen la localidad seleccionada. Puedes mirar alrededor, acercar, volver a la orientación inicial o regresar al plano.
4. Elige otra localidad para comparar las dos últimas vistas y sus medidas. La comparación alterna los puntos en un solo visor para reducir el consumo de memoria.

## Referencias del recinto

| Elemento | Referencia | Aplicación |
| --- | --- | --- |
| Cancha y orientación | El club publica 105 × 68 m. El perímetro cartográfico permite estimar el eje norte en unos 18°. | Textura procedural de césped, líneas de fútbol, arcos y redes. Las medidas indican la escala del modelo. |
| Tribunas | La boletería del club distingue Norte, Sur, Andes y Preferencial. Su plano también identifica Pacífico y el tramo central VIP. | Cinco zonas seleccionables. Preferencial ocupa el centro de Pacífico entre las dos alas, y ambas galerías quedan detrás de sus arcos. |
| Infraestructura | Las fotografías de las reparaciones de 2025 muestran gradas rojas y blancas, un volumen de prensa, bancas, rejas y luminarias en torres. | Gradas rectas con pendientes diferenciadas, butacas en Preferencial, rejas con transparencia visual, bancas y torres reticuladas. |
| Entorno | La planta de OpenStreetMap y las imágenes aéreas sitúan el campo junto a avenida Maipú y Santo Domingo, dentro del tejido urbano del valle. | Entorno y relieve simplificados. La vista Exterior apunta hacia el lado de Maipú. |

- [Unión San Felipe · Historia, avenida Maipú y dimensiones de cancha](https://www.unionsanfelipe.com/splash-stadium/)
- [Unión San Felipe · Sectores y plano de referencia](https://www.tiendausf.cl/)
- [ANFP · Ficha de Unión San Felipe y recinto local](https://www.anfp.cl/clubes/union-san-felipe/)
- [Diario VTV · Fotografías de las reparaciones de 2025](https://www.diariovtv.cl/categoria/aconcagua/municipalidad-san-felipe-inspecciona-trabajos-estadio-municipal)
- [SoyChile · Recorrido y bancas de Pacífico](https://www.soychile.cl/quillota/sociedad/2025/07/24/914894/felipe-estadio-mejoro-inversiones-royalty.html)
- [OpenStreetMap · Terreno de juego](https://www.openstreetmap.org/way/90525641)
- [Esri World Imagery · Referencia visual aérea](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)

La fotografía histórica de portada es [obra de Manxuc](https://commons.wikimedia.org/wiki/File:Estadio_Municipal_de_San_Felipe.JPG), bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Se adaptó el encuadre y se convirtió a WebP. Las fotografías de prensa y la imagen satelital solo se consultaron como referencias.

## Implementación

React 19, TypeScript, Three.js, Vite y CSS. El módulo WebGL se carga de manera diferida. El plano sigue disponible durante la carga y si el navegador no admite WebGL 2. El renderizado funciona por demanda, con geometría agrupada, butacas instanciadas y densidad adaptada al dispositivo.

- `src/model/` contiene cancha, arquitectura, iluminación, graderías y entorno. `layout.ts` define los ejes, niveles y tramos que usan el plano y la escena.
- `src/data/locations.ts` genera los sectores, filas y localidades. Cada localidad tiene posición y orientación a partir de la grada correspondiente.
- `src/view/` administra la cámara orbital y Seat View. La altura de observación es de 1,14 m sobre la fila en vista sentada y 1,63 m en vista de pie. El rumbo inicial apunta al centro de la cancha. Al mirar o cambiar el zoom, la posición del ojo permanece anclada.
- `src/ui/` conecta plano, búsqueda, indicadores y comparación con el visor.

## Desarrollo

Requiere Node.js 24 y npm.

```powershell
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Para ejecutar la prueba de navegador, instala Chromium con `npx playwright install chromium`, inicia `npm run preview -- --host 127.0.0.1 --port 4297 --strictPort` y ejecuta `npm run test:browser`. Las variables opcionales `SF_URL`, `SF_CHROMIUM` y `SF_EVIDENCE` seleccionan URL, binario y carpeta de capturas. Vercel compila el proyecto con el preset Vite y sirve `dist`. No requiere variables de entorno.

## Límites de precisión

La reconstrucción no usa un levantamiento oficial ni una planilla de venta. La numeración, filas, dimensiones de gradas, ubicación de asientos, rejas, accesos y entorno son aproximaciones. Una posición de galería indica un punto de vista de pie. Las imágenes del modelo sirven para comparar posiciones y no garantizan la visibilidad o el acceso de una entrada determinada. La iluminación nocturna es simulada.

## Luz del partido y alrededores

El simulador calcula la posición solar con SunCalc y la hora civil de Chile. Su eje de cancha utiliza una orientación cartográfica aproximada de 17,6° respecto al norte geográfico. La exposición individual cruza la geometría de la escena a la altura de ojos. Dos proyectores de referencia aportan sombras y el resto completa la cobertura visual. La intensidad es ilustrativa. [Cancha en OpenStreetMap](https://www.openstreetmap.org/way/90525641).

El entorno conserva el trazado de Maipú y Santo Domingo y diferencia veredas de acceso, cruces y frentes inmediatos de forma orientativa. Las posiciones de pie conservan la altura de observación que corresponde a las galerías. [Cartografía de referencia](https://www.openstreetmap.org/way/90525641).
