---
title: 'JavaScript ES2024+: Refatoração com Object.groupBy e Métodos Imutáveis'
slug: javascript-es2024-object-groupby-immutable-array-refactoring
locale: pt-PT
category: Buenas prácticas
meta_description: >-
  Refatore coleções legadas em JavaScript com Object.groupBy, toSorted e
  toReversed do ES2024+. Código limpo com regras ESLint e documentação JSDoc.
summary: >-
  Modernize a agregação de dados e evite efeitos secundários através de
  Object.groupBy e métodos de cópia de arrays segundo a norma ES2024+.
faq:
  - q: Qual a principal vantagem de Map.groupBy sobre Object.groupBy?
    a: >-
      Map.groupBy aceita objetos complexos como chaves de indexação, enquanto
      Object.groupBy coage qualquer identificador para formato de string ou
      símbolo.
  - q: Os novos métodos imutáveis afetam a performance da aplicação?
    a: >-
      Para matrizes típicas de aplicações web, o impacto na memória é
      desprezível face aos ganhos substanciais em previsibilidade e eliminação
      de efeitos secundários.
status: published
published_at: '2026-12-29'
---

## Modernização de Coleções em JavaScript ES2024+

A manipulação de matrizes e coleções de dados em código JavaScript legado dependia habitualmente de ciclos iterativos ou de funções redutoras (`reduce`) complexas. Estes padrões resultavam frequentemente em alterações inadvertidas do estado em memória. A especificação ES2024+ resolve estas limitações ao fornecer métodos integrados no motor da linguagem: `Object.groupBy`, `Map.groupBy` e as variantes imutáveis de transformação de listas (`toSorted`, `toReversed`, `toSpliced`).

A aplicação destas funções reduz o código redundante e simplifica substancialmente a documentação gerada por ferramentas de inteligência artificial.

### Diagnóstico do Código Legado (Antes)

Antes do ES2024, organizar objetos por uma chave exigia criar objetos auxiliares de forma explícita, enquanto a ordenação modificava a matriz original.

```javascript
// Código legado: mutabilidade acidental e sintaxe morosa
function processLegacyMetrics(events) {
  var grouped = {};
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    if (!grouped[ev.category]) {
      grouped[ev.category] = [];
    }
    grouped[ev.category].push(ev);
  }
  
  // Mutação direta da matriz de entrada
  events.sort(function(a, b) {
    return b.timestamp - a.timestamp;
  });
  
  return grouped;
}
```

Este método compromete a integridade do fluxo de dados: qualquer outra invocação que dependa da ordenação primitiva sofrerá impactos imprevistos.

### Refatoração com ES2024+ e JSDoc Estruturado (Depois)

Refatoramos a rotina adotando `Object.groupBy` e a operação pura `toSorted()`, adicionando comentários semânticos compatíveis com JSDoc.

```javascript
/**
 * @typedef {Object} MetricEvent
 * @property {string} id Identificador unívoco do evento.
 * @property {string} category Categoria do evento telemétrico.
 * @property {number} timestamp Registo temporal em milissegundos.
 */

/**
 * Agrupa os registos por categoria sem adulterar as referências originais.
 *
 * @param {readonly MetricEvent[]} events Matriz de eventos a processar.
 * @returns {Record<string, MetricEvent[]>} Eventos organizados por chave.
 */
export function processTelemetryMetrics(events) {
  if (!Array.isArray(events)) {
    throw new TypeError("Deverá fornecer uma matriz de eventos válida.");
  }

  // Agrupamento nativo ES2024+ declarativo
  const categorizedEvents = Object.groupBy(events, ({ category }) => category);

  // Ordenação imutável: integridade dos dados garantida
  const chronologicallyOrdered = events.toSorted(
    (prev, next) => next.timestamp - prev.timestamp
  );

  return {
    ...categorizedEvents,
    _recentQueue: chronologicallyOrdered.slice(0, 5)
  };
}
```

### Configurações de Formatação e ESLint

Para certificar a conformidade do código em repositórios partilhados:

- `no-param-reassign`: Impede modificações acidentais em referências passadas por parâmetro.
- `prefer-object-has-own`: Promove o uso seguro de identificação de propriedades.
- `jsdoc/require-returns-type`: Assegura a consistência dos tipos devolvidos para motores de inferência.

### Lista de Verificação para Auto-Doc AI

- [ ] Foram substituídas as chamadas destrutivas a `sort()` por `toSorted()`?
- [ ] A tipagem JSDoc declara explicitamente o dicionário resultante (`Record<string, ...>`)?
- [ ] O código cumpre as diretrizes de largura de linha definidas no Prettier?
