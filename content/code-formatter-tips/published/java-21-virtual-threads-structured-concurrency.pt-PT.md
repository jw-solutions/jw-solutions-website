---
title: 'Java 21+: Concorrência Estruturada e Virtual Threads para Código Limpo'
slug: java-21-virtual-threads-structured-concurrency
locale: pt-PT
category: Tips de Sintaxis | Buenas prácticas | Auto-Doc AI
meta_description: >-
  Domine o Java 21+ com Virtual Threads e Concorrência Estruturada. Elimine
  callbacks complexos e melhore a legibilidade com Google Java Style.
summary: >-
  Aprenda a refatorizar código legado baseado em threads pesadas e callbacks
  usando Virtual Threads e Structured Concurrency no Java 21+.
faq:
  - q: Porque devo usar Virtual Threads em vez de threads tradicionais de SO?
    a: >-
      As threads virtuais são geridas pela Máquina Virtual Java e não pelo
      sistema operativo, permitindo criar milhões delas em simultâneo com
      consumo mínimo de memória, eliminando pools de threads complexos.
  - q: Como é que o StructuredTaskScope evita fugas de threads?
    a: >-
      O StructuredTaskScope impõe um limite estrito ao ciclo de vida das
      subtarefas concorrentes. Nenhuma thread filha pode escapar do bloco
      `try-with-resources`, garantindo término ou cancelamento antes da saída do
      âmbito.
status: published
published_at: '2026-12-04'
---

A chegada do Java 21 transformou radicalmente a forma como os arquitetos e programadores desenham sistemas concorrentes e de alta concorrência. Tradicionalmente, o desenvolvimento em Java dependia de threads do sistema operativo (OS Threads), que são dispendiosas em termos de memória e tempo de criação. Além disso, a gestão manual de múltiplas tarefas concorrentes resultava frequentemente em código difícil de manter, propenso a fugas de recursos e com legibilidade duvidosa.

 Neste artigo técnico, exploraremos como refatorizar código legado baseado no tradicional `ExecutorService` e callbacks aninhados para o modelo moderno de **Virtual Threads** e **Structured Concurrency**. Estas funcionalidades não só otimizam o desempenho do hardware subjacente, como simplificam o fluxo de controlo, permitindo aplicar estritamente as diretrizes do padrão **Google Java Style** e promovendo uma documentação clara através de Javadoc robusto.

### O Problema do Código Legado: Threads Tradicionais e Complexidade

Imagine um sistema legado onde precisamos de consultar vários serviços em simultâneo para montar um objeto de transferência de dados (DTO). Historicamente, isto exigia configurar um `ThreadPoolExecutor`, lançar tarefas `Callable`, gerir futuros (`Future<T>`) manualmente e lidar com exceções bloqueantes dispersas por toda a pilha de chamadas. O resultado típico é um código sujeito a erros como `java-reached-end-of-file-while-parsing` devido ao aninhamento excessivo de blocos try-catch e lambdas.

### Antes: Código Legado com Executors e Futures

```java
// Código herdado antes do Java 21
public class LegacyOrderProcessor {
    private final ExecutorService executor = Executors.newFixedThreadPool(10);

    public OrderDetails processOrder(String orderId) throws Exception {
        Future<Customer> custFuture = executor.submit(() -> fetchCustomer(orderId));
        Future<List<Item>> itemsFuture = executor.submit(() -> fetchItems(orderId));
        
        // Bloqueante e propenso a erros de manipulação de exceções
        return new OrderDetails(custFuture.get(), itemsFuture.get());
    }
}
```

### Depois: Java 21+ com StructuredTaskScope e Virtual Threads

Com o Java 21, podemos tirar partido do `StructuredTaskScope` juntamente com as threads virtuais (`Thread.ofVirtual()`). Isto agrupa tarefas concorrentes numa única unidade de trabalho delimitada, garantindo que os subprocessos não ficam órfãos e facilitando a depuração.

```java
/**
 * Processador de encomendas moderno baseado em Java 21.
 * Utiliza concorrência estruturada para garantir segurança e legibilidade.
 */
public class ModernOrderProcessor {

    public record OrderDetails(Customer customer, List<Item> items) {}

    /**
     * Processa a encomenda de forma concorrente e segura.
     * 
     * @param orderId Identificador único da encomenda.
     * @return OrderDetails contendo dados consolidados.
     * @throws Exception Se ocorrer falha em alguma subtarefa.
     */
    public OrderDetails processOrder(String orderId) throws Exception {
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
            var customerTask = scope.fork(() -> fetchCustomer(orderId));
            var itemsTask = scope.fork(() -> fetchItems(orderId));

            scope.join();
            scope.throwIfFailed();

            return new OrderDetails(customerTask.get(), itemsTask.get());
        }
    }
}
```

### Lista de Verificação e Auto-Documentação por IA

Para garantir que as suas ferramentas de Auto-Doc AI interpretam corretamente o seu código:
- [ ] Utilize blocos `try-with-resources` para gerir o ciclo de vida do `StructuredTaskScope`.
- [ ] Assegure que cada método público está documentado com Javadoc completo indicando exceções.
- [ ] Aplique formatação consistente respeitando a indentação do Google Java Style.
