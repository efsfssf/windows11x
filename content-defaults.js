/* Initial public content. Server saves take precedence. */
window.WCOS_DEFAULTS = {
  "solutions": [],
  "snapshot": "27.11.2026",
  "artifactHash": "F176234866798F8A5BF6AA4810739877845C54394042F289C2A2CCF3F1ACD62F",
  "gates": [
    {
      "id": "G0",
      "title": "Безопасная исходная точка",
      "subtitle": "Версии, снимки VM и возможность вернуться назад",
      "focus": false,
      "status": "partial",
      "statusText": "частично доказано",
      "context": "Хеши исследованных компонентов известны. Перед новым загрузочным тестом нужно отдельно связать конкретную VM, её текущие файлы и рабочий checkpoint.",
      "tasks": [
        {
          "id": "g0-hashes",
          "title": "Зафиксировать версии и SHA исходных PE",
          "description": "Исследованы FOS 22000 и смешанный набор NT 26100: ядро .9457, winload .9444, схема .9278. Старые адреса .1742 с ними не смешиваются.",
          "proof": "Таблица версий и SHA в master handoff и семантическом отчёте.",
          "done": true
        },
        {
          "id": "g0-checkpoint",
          "title": "Записать известный checkpoint восстановления",
          "description": "В материалах упомянут Before-PhaseBinding-26100-9457; это историческая точка, не подтверждение состояния каждой нынешней VM.",
          "proof": "Есть имя сохранённого checkpoint и его происхождение.",
          "done": true
        },
        {
          "id": "g0-vm",
          "title": "Подтвердить текущую VM и рабочий снимок перед тестом",
          "description": "Сопоставить имя гостя, его версии, контрольный снимок и доступный rollback. Выполнить это для той машины, где будет новый эксперимент.",
          "proof": "Один журнал с VM, snapshot, версией winload/schema и путём возврата.",
          "done": false
        },
        {
          "id": "g0-log",
          "title": "Вести один журнал для каждой загрузки",
          "description": "Результаты TraceSmoke A/B/C и AL=0 относятся к разным загрузкам. Для нового опыта записывать отдельный ID загрузки.",
          "proof": "В каждом новом логе указаны VM, дата, ревизии и порядок наблюдений.",
          "done": false
        }
      ]
    },
    {
      "id": "G1",
      "title": "Понять работающую Factory OS 22000",
      "subtitle": "Эталон реальной Core OS на PC",
      "focus": false,
      "status": "partial",
      "statusText": "эталон изучен",
      "context": "FOS показывает, как действительно связаны MainOS, OSData, BSP, реестр и расширение ядра. Её двоичные файлы не являются готовой заменой компонентам 26100.",
      "tasks": [
        {
          "id": "g1-boot",
          "title": "Подтвердить настоящую загрузку FOS и привязку трёх фаз",
          "description": "В FOS-KD-Test WinDbg видел загруженный statesepext.sys, а IAT Phase0/1/2 указывали на его экспорты.",
          "proof": "Runtime WinDbg: модуль в памяти и три адреса IAT → statesepext.",
          "done": true
        },
        {
          "id": "g1-volumes",
          "title": "Составить карту M:, O:, B: и фильтра XRo",
          "description": "В одном FOS госте M: = MainOS, O: = OSData, B: = BSP. XRo наблюдался на M: и B:.",
          "proof": "Вывод mountvol/fltmc, BCD с osdatadevice=O: и bspdevice=B:.",
          "done": true
        },
        {
          "id": "g1-object",
          "title": "Проследить OSDataRoot до реального тома O:",
          "description": "Живая цепочка Object Manager доведена через ArcName и раздел до HarddiskVolume9 = O:.",
          "proof": "В одном runtime логе показаны все звенья символических ссылок.",
          "done": true
        },
        {
          "id": "g1-registry",
          "title": "Описать OSBOOT, DEVICES, OSDATA и правила реестра",
          "description": "Сводки экспортов и runtime persistence собраны. Прямая запись в OSDATA сохранилась, но одно выбранное правило автоперенаправления не подтвердилось.",
          "proof": "Сводки HiveList, экспорты и отдельные тесты persistence без обобщения на все правила.",
          "done": true
        },
        {
          "id": "g1-producers",
          "title": "Довести до конца причину подключения OSBOOT/DEVICES",
          "description": "Условия attach в обоих winload найдены, но происхождение selector, boolean и backing store не закрыто.",
          "proof": "Полный producer → guard → path → loader block → kernel mount граф и, при необходимости, runtime подтверждение.",
          "done": false
        }
      ]
    },
    {
      "id": "G2",
      "title": "Источник API Set и ранний Host",
      "subtitle": "Текущая ближайшая развилка",
      "status": "partial",
      "statusText": "LAB Host исполняется · доверие открыто",
      "focus": false,
      "context": "T1-C: финальная LAB V6 схема и два Host подтверждены. T1-D/F/H: оригинальный FOS22000 statesepext реально загружен и исполняется на NT26100, но это не согласованный нативный Host 26100; обычная доверенная загрузка, подписи и full servicing остаются открыты.",
      "tasks": [
        {
          "id": "g2-selector",
          "title": "Доказать выбор альтернативной базы через BaseApiSetSchema",
          "description": "Путь в winload найден статически; прежний TraceSmoke под boot debugger показал реальное чтение альтернативного PE.",
          "proof": "Winload callgraph и WinDbg предупреждение/точки A–C старого опыта.",
          "done": true
        },
        {
          "id": "g2-v7",
          "title": "Понять, почему старый V6-only TraceSmoke потерял Host",
          "description": "В прежнем опыте legacy Host был до dynamic composition, затем исчез. Причина связана с embedded V7; отдельные детали являются реконструкцией.",
          "proof": "A/B/C одной загрузки, структурный разбор V7 и исправления старых гипотез.",
          "done": true
        },
        {
          "id": "g2-dual",
          "title": "Создать и офлайн проверить новую схему V6 + embedded V7",
          "description": "Оба State Separation Host внесены в два представления. Пользовательский скрипт дал PASS; архивный DLL здесь дополнительно совпал по SHA.",
          "proof": "SHA 75FB8F…C0BBD, два Host в V6/V7, 984 контрактов, HashMismatch.",
          "done": true
        },
        {
          "id": "g2-trust",
          "title": "Установить исход загрузочного доверия для нового PE",
          "description": "Модифицированный файл имеет HashMismatch. Старое допущение файла отладчиком не доказывает самостоятельный boot без WinDbg.",
          "proof": "Для именно нового SHA зафиксировано: CI отказ / принятие с boot debugger / другой проверенный путь.",
          "done": false
        },
        {
          "id": "g2-final",
          "title": "Проверить два Host в финальной схеме после композиции",
          "description": "Формат файла уже проверен; теперь важен активный буфер winload после dynamic extensions.",
          "proof": "Один trace нового файла: выбранная база, final composed namespace и оба непустых Host.",
          "done": false
        },
        {
          "id": "g2-host",
          "title": "Найти согласованный 26100 Host и пакеты",
          "description": "На текущей штатной 26100 нет готовых statesepext.sys/onecorestateseparationext.dll. FOS 22000 — эталон, не доказанный drop-in.",
          "proof": "Проверенные PE/CAT/MUM/версия, путь доверия и совместимость компонентов 26100.",
          "done": false
        }
      ]
    },
    {
      "id": "G3",
      "title": "Ранние ульи и отдельное хранилище",
      "subtitle": "OSBOOT · DEVICES · OSDATA · BSP",
      "focus": false,
      "status": "partial",
      "statusText": "OSBOOT/DEVICES/OSDATA загружены · backing открыт",
      "context": "T1-I NT26100 Enabled1: WinDbg `!reg hivelist` показал реальные OSBOOT, DEVICES и OSDATA (HiveAddr ffffe6875d56f000); `!reg querykey \\REGISTRY\\MACHINE\\OSDATA` подтвердил KCB и Notifications. `\\OSDataRoot→\\Device\\OSDataDevice→Disk1 Partition2` проверено ранее в T1-H. Однако строки файлов hivelist не подтверждают полный физический маршрут; отдельные SAM/SECURITY, BSP и persistence after reboot остаются открытыми, g3-store не закрыт.",
      "tasks": [
        {
          "id": "g3-code",
          "title": "Найти OSBOOT/DEVICES attach paths в winload 22000 и 26100",
          "description": "Статические callsites и проверки selector/boolean найдены для обеих версий.",
          "proof": "RVA и инструкции первого аудита hive gates; без утверждения, что ветви исполнялись.",
          "done": true
        },
        {
          "id": "g3-guards",
          "title": "Раскрыть происхождение всех условий attach",
          "description": "Не назначать произвольный смысл BL/R15B и R13D/R12D до полного producer graph.",
          "proof": "Каждое условие связано с источником, BCD/registry input и ошибочным путём.",
          "done": false
        },
        {
          "id": "g3-store",
          "title": "Связать каждый ранний улей с конкретным backing store",
          "description": "Нужны действительные источники OSBOOT, DEVICES и OSDATA, порядок их открытия и loader block entries.",
          "proof": "Путь файла, устройство, время attach и kernel mount подтверждены в одной согласованной конфигурации.",
          "done": false
        },
        {
          "id": "g3-layout",
          "title": "Подготовить отдельные OSData и BSP для 26100 PoC",
          "description": "Цель — реальная архитектура раннего хранения, а не буквы дисков после загрузки.",
          "proof": "BCD, устройства, разделы и Object Manager показывают независимые целевые stores.",
          "done": false
        },
        {
          "id": "g3-persist",
          "title": "Проверить сохранение раннего состояния после reboot",
          "description": "Реестр и файлы должны находиться в предусмотренных stores до обычного входа пользователя.",
          "proof": "Один и тот же объект пережил reboot, а backing store и маршрут записи показаны.",
          "done": false
        }
      ]
    },
    {
      "id": "G4",
      "title": "Привязка Phase0/1/2 и совместимость",
      "subtitle": "Ранний вызов — только начало настоящей State Separation",
      "focus": true,
      "status": "partial",
      "statusText": "Phase0/1/2 callbacks EAX=0 · T1-I Enabled1",
      "context": "T1-H ранее доказала Phase0 Enabled1 EAX0 и два REG_LINK. T1-I NT26100 Enabled1: CNG CheckSeedfileValue memcmp EAX0, CNG real handle OSBOOT\\RNG, HiveRedirectionList четыре REG_SZ; оригинальная FOS22000 Phase1 gu вернула EAX0, а Phase2 реально вызвана из nt!ExpWnfGetNameStoreRegistryRoot при CL1 и gu вернула EAX0. В !reg hivelist подтверждён отдельный OSDATA hive. В этой T1-I загрузке Phase0 return самостоятельно не перемеряли. Не доказаны полный kernel boot, фактическое физическое расположение SAM/SECURITY/OSDATA, устойчивость state после reboot, CM lifecycle/locks и нативный подписанный Host26100. Строгая T1-I задача по target files остаётся открытой.",
      "tasks": [
        {
          "id": "g4-abi",
          "title": "Восстановить форму вызовов Phase0/1/2 на двух ядрах",
          "description": "Phase0 получает два BOOLEAN, Phase1 один, Phase2 BOOLEAN и два UNICODE_STRING*. Phase2 зависит от WNF, а не всегда идёт прямо при boot.",
          "proof": "Шесть callsites, IAT и status paths двух hash-pinned ядер.",
          "done": true
        },
        {
          "id": "g4-api",
          "title": "Классифицировать 26 импортов statesepext",
          "description": "Исследованы реальные Nt bodies: 4 SAME только в ограниченном scope, 22 INCONCLUSIVE. Это законченный аудит уровня доказательств, не совместимость всего файла.",
          "proof": "Матрица 26 API и отчёт от 11 ноября.",
          "done": true
        },
        {
          "id": "g4-init",
          "title": "Проверить обычный путь сохранения INIT",
          "description": "Новое import dependency получает 0x04000000; обычная очистка не освобождает его INIT. Другие unload/discard пути остаются открытыми.",
          "proof": "Семантический аудит и INIT lifecycle report.",
          "done": true
        },
        {
          "id": "g4-iat",
          "title": "Показать живые IAT трёх фаз на совместимый Host 26100",
          "description": "В штатной 26100 они указывают на fallback STATUS_NOT_SUPPORTED. Нужны адреса принятого расширения после ранней загрузки.",
          "proof": "Одна загрузка с адресами трёх IAT → конкретный загруженный 26100 Host.",
          "done": false
        },
        {
          "id": "g4-cm",
          "title": "Закрыть CM create/link/rename/copy и обработку ошибок",
          "description": "Для Phase0 важны ACL, locking, частичные изменения и rollback. Поиск совпавших имён экспортов недостаточен.",
          "proof": "Сравнение внешней семантики на реальных путях и восстановимое поведение при ошибках.",
          "done": false
        },
        {
          "id": "g4-scratch",
          "title": "Проверить общий scratch и поздний Phase2",
          "description": "Atomic публикация WNF handle происходит после callback и не доказывает взаимное исключение внутри statesepext.",
          "proof": "Граф вызовов, lock scopes, жизненный цикл образа и допустимый параллелизм.",
          "done": false
        }
      ]
    },
    {
      "id": "G5",
      "title": "Первый минимальный boot PoC",
      "subtitle": "Hyper-V Gen2 · воспроизводимая ранняя загрузка",
      "focus": false,
      "status": "partial",
      "statusText": "Desktop снова доступен · Core boot, OSData и MainOS RO требуют доказательств",
      "context": "LAB достигла Desktop. 24.11 пользователь подтвердил стабильную taskbar, исчезновение общих лагов и рабочий RunAs; более поздний скриншот CoreLab показывает Appinfo Running. Explorer зависает при открытии папок (WER AppHangB1). Ранее T1-I/T1-K подтвердили фазы, ранние ульи и конкретные SCM-проверки в своих опытах, T1-R — FOS7 Stage/Verify 7/7. Это важные LAB-вехи, но критерии задач G5 всё ещё требуют единого контролируемого trace, проверенного rollback и повторяемости. Отметки задач не изменены; MainOS RO, полная persistence, штатное доверие CI и servicing не доказаны.",
      "tasks": [
        {
          "id": "g5-parts",
          "title": "Собрать согласованный набор boot/kernel/host/hives",
          "description": "Все компоненты и хранилища должны соответствовать выбранной 26100 ревизии и цепочке доверия.",
          "proof": "Манифест версий, SHA, подписи, BCD и rollback для одной VM.",
          "done": false
        },
        {
          "id": "g5-boot",
          "title": "Добиться первой контролируемой загрузки",
          "description": "Фиксировать не только экран Windows, но и точки загрузчика, ранние ульи и состояние IAT.",
          "proof": "Воспроизводимый boot trace с Host и правильными ранними источниками.",
          "done": false
        },
        {
          "id": "g5-errors",
          "title": "Разделить отказ CI, parser, Host и hive",
          "description": "Отрицательный результат должен назвать этап, на котором остановилась загрузка.",
          "proof": "Код ошибки/трасса и точка отказа, без склеивания с прежними 0x5F и 0xC0000005.",
          "done": false
        },
        {
          "id": "g5-repeat",
          "title": "Повторить PoC после восстановления",
          "description": "Повторяемость важна до заявления об успешном Core пути.",
          "proof": "Повтор на том же контролируемом наборе и сверка результатов.",
          "done": false
        }
      ]
    },
    {
      "id": "G6",
      "title": "Доказать настоящую Core OS",
      "subtitle": "Защита, перенаправление, сохранение, обслуживание",
      "focus": false,
      "status": "wait",
      "statusText": "не достигнуто",
      "context": "Условия полноценной Core OS проверяются отдельно: защищённая MainOS, постоянный OSData, реальные redirects, обслуживание и целостность. Сохранённый postboot-аудит 11.11 (0/7) — исторический результат; он не пересчитывался по поздним успехам Enabled1 и не является актуальной оценкой проекта. Нового формального аудита пока нет; Desktop не заменяет эти проверки.",
      "tasks": [
        {
          "id": "g6-mainos",
          "title": "Проверить защищённый MainOS",
          "description": "Нужны разные типы попыток записи и доказанная роль фильтра/политики, а не один отказ доступа.",
          "proof": "Контролируемая матрица разрешённых/запрещённых записей с источником запрета.",
          "done": false
        },
        {
          "id": "g6-osdata",
          "title": "Проверить постоянный OSData и Data",
          "description": "Изменяемые данные должны жить на собственных backing stores и переживать перезагрузку.",
          "proof": "Файлы и реестр сохраняются после reboot с доказанным физическим маршрутом.",
          "done": false
        },
        {
          "id": "g6-redirect",
          "title": "Проверить реальные правила перенаправления файлов и реестра",
          "description": "Отдельная прямая запись в HKLM\\OSDATA не доказывает автоматическое перенаправление.",
          "proof": "Выбранные правила с исходным и конечным путём, результатом и возвратом после reboot.",
          "done": false
        },
        {
          "id": "g6-servicing",
          "title": "Проверить обновление и восстановление",
          "description": "Защищённая MainOS должна обновляться и восстанавливаться без потери нужного состояния.",
          "proof": "Сценарий servicing, rollback/reset и последующий boot в контролируемой VM.",
          "done": false
        },
        {
          "id": "g6-integrity",
          "title": "Зафиксировать целостность всей конфигурации",
          "description": "Схема, Host, разделы, hives, фильтры и политика должны работать вместе.",
          "proof": "Единый воспроизводимый набор измерений, а не набор разрозненных удачных тестов.",
          "done": false
        }
      ]
    },
    {
      "id": "G7",
      "title": "Оболочка и приложения",
      "subtitle": "Только после доказанного WCOS Core",
      "focus": false,
      "status": "future",
      "statusText": "отложено",
      "context": "Оболочка, AppModel и OOBE — отдельное направление. Вывод обычных пользовательских Win32-приложений из host-системы и их запуск через VAIL вынесены в G8; это целевой этап, а не подтверждённый результат.",
      "tasks": [
        {
          "id": "g7-appmodel",
          "title": "Подтвердить AppModel на Core",
          "description": "Для UWP/WinUI нужен рабочий системный слой приложений поверх доказанного G6.",
          "proof": "Установка и запуск приложения с ожидаемым состоянием и обновлением.",
          "done": false
        },
        {
          "id": "g7-ux",
          "title": "Перенести подходящие элементы Santorini/Composer",
          "description": "Оригинальная 20279 — источник UX, но не современное ядро.",
          "proof": "Совместимая оболочка на Core 26100 с задокументированными зависимостями.",
          "done": false
        },
        {
          "id": "g7-oobe",
          "title": "Построить настройку пользователя и OOBE",
          "description": "В раннем исследовании 20279 создание пользователя через изученные WinRT API завершилось 0x80070005.",
          "proof": "Успешный первый запуск и создание учётной записи в выбранной архитектуре.",
          "done": false
        }
      ]
    },
    {
      "id": "G8",
      "title": "Win32 вне host-системы · VAIL",
      "subtitle": "Отказ от обычного Win32-хоста и изолированный запуск приложений",
      "status": "future",
      "statusText": "целевая модель · не реализована",
      "focus": false,
      "context": "По цели проекта пользовательские Win32-приложения должны запускаться через изолированный VAIL-слой, а не напрямую в основной WCOS-системе. В опубликованных результатах рабочий VAIL на NT 26100 не подтверждён. Это не универсальное определение всех вариантов WCOS и не указание удалить системные DLL из текущей рабочей LAB-конфигурации. Источник модели: Microsoft Learn, GPU paravirtualization → VAIL container; исследования проекта откладывали контейнерный слой до работающего Core.",
      "tasks": [
        {
          "id": "g7-win32",
          "title": "Исследовать изолированный Win32 слой",
          "description": "Только если реальный Core стабилен и понятны границы контейнера.",
          "proof": "Отдельное приложение в изоляции без подмены архитектуры обычной Windows.",
          "done": false
        },
        {
          "id": "g8-host-composition",
          "title": "Составить и проверить host-систему без обычного Win32-запуска",
          "description": "Инвентаризировать зависимости служб, оболочки и загрузки; подготовить целевой состав образа, в котором пользовательский Win32 не запускается напрямую в host.",
          "proof": "Воспроизводимый образ загружается, необходимые службы и оболочка работают, граница запрета прямого пользовательского Win32-запуска измерена, есть проверенный возврат.",
          "done": false
        },
        {
          "id": "g8-vail-launch",
          "title": "Запустить тестовую Win32-программу в VAIL на целевой системе",
          "description": "Подтвердить совместимый контейнерный runtime, гостевой образ и путь запуска приложения на NT 26100. Наличие названий пакетов или Hyper-V само по себе не считается успехом.",
          "proof": "Журнал одной конфигурации с версиями и происхождением компонентов показывает запуск и завершение Win32-программы именно в изолированной VAIL-среде на целевой системе.",
          "done": false
        },
        {
          "id": "g8-vail-integration",
          "title": "Проверить окна, данные и изоляцию приложений VAIL",
          "description": "Проверить отображение окна, ввод, разрешённый обмен файлами, сохранение состояния и изоляцию host/guest.",
          "proof": "Воспроизводимые проверки окон и ввода, сохранения данных после перезапуска среды и недоступности запрещённых host-ресурсов с журналом результата и ограничений.",
          "done": false
        }
      ]
    }
  ],
  "days": [
    {
      "day": "05",
      "title": "Сформулирована цель и выбран эталон",
      "text": "Factory OS 22000 стала рабочим образцом. Начаты сравнения XRo, State Separation, реестра и исходников Windows 10X 20279.",
      "tags": [
        "FOS 22000",
        "архитектура",
        "20279"
      ],
      "date": "2026-11-05"
    },
    {
      "day": "06",
      "title": "Появилась карта loader и реестра",
      "text": "Найдены вызовы фаз и различия OSBOOT/DEVICES. Совпадение 26 имён импортов ещё не признано совместимостью.",
      "tags": [
        "Phase ABI",
        "реестр",
        "26100.1742"
      ],
      "date": "2026-11-06"
    },
    {
      "day": "07",
      "title": "Выяснился ранний блокер Host",
      "text": "Runtime FOS подтвердил привязку statesepext. Штатная 26100 имела пустые State Separation Host, старые CAB были версии 22000.",
      "tags": [
        "Host",
        "SEALED",
        "CAB"
      ],
      "date": "2026-11-07"
    },
    {
      "day": "08",
      "title": "Найден выбор альтернативной базы",
      "text": "BaseApiSetSchema и boot signing разобраны по winload. Postboot D: аудит дал 16/20, но Core 0/7.",
      "tags": [
        "BaseApiSetSchema",
        "CI",
        "postboot"
      ],
      "date": "2026-11-08"
    },
    {
      "day": "09",
      "title": "TraceSmoke дошёл до winload",
      "text": "С boot debugger альтернативный PE был реально прочитан. Старый Host существовал до dynamic composition, но не в конечной legacy записи.",
      "tags": [
        "WinDbg",
        "TraceSmoke",
        "runtime"
      ],
      "date": "2026-11-09"
    },
    {
      "day": "10",
      "title": "Разобран embedded V7 и исправлены ошибки",
      "text": "Установлено различие V6/V7; SEALED не запрещает Host в исходной базе. Выводы разных TraceSmoke загрузок разделены.",
      "tags": [
        "V7",
        "SEALED",
        "исправления"
      ],
      "date": "2026-11-10"
    },
    {
      "day": "11",
      "title": "Сравнены два настоящих ядра",
      "text": "Фазы и INIT уточнены на K22000/K26100: 4/26 SAME ограниченно, 22 INCONCLUSIVE. FOS OSDataRoot доведён до O:, guards OSBOOT/DEVICES найдены.",
      "tags": [
        "семантика",
        "INIT",
        "Object Manager"
      ],
      "date": "2026-11-11"
    },
    {
      "day": "12",
      "title": "Новая схема V6+V7 прошла офлайн проверку",
      "text": "Двойная схема V6+V7 прошла офлайн-проверку: оба Host видны в исходных представлениях, SHA совпадает, Authenticode HashMismatch. На 12.11 runtime этой версии ещё не проверяли; последующий T1-B от 13.11 выявил отказ композиции C00000E4.",
      "tags": [
        "dual V6+V7",
        "OFFLINE PASS",
        "архивная точка"
      ],
      "date": "2026-11-12"
    },
    {
      "day": "13",
      "date": "2026-11-13",
      "title": "T1-B: обнаружен конкретный отказ композиции",
      "text": "В WinDbg 26100.1742 выбрал V6+embedded V7 DLL и разрешил её загрузку только с boot debugger. Обе входные схемы валидны, промежуточная V6 без строк; ApiSetValidateSchemaFormat возвращает C00000E4. Финальные Host не получены.",
      "tags": [
        "WinDbg",
        "C00000E4",
        "T1-B",
        "runtime"
      ]
    },
    {
      "day": "14",
      "date": "2026-11-14",
      "title": "LAB-1742: совместимый офлайн кандидат, runtime заблокирован",
      "text": "Внешний ИИ создал V6 LAB DLL на базе 26100.1591: 974 контракта, два Host, 71 офлайн PASS по отчёту. Пользователь сообщил о новой неуспешной загрузке без кода WinDbg. G2 остаётся открытым, Core 26100 не доказана.",
      "tags": [
        "LAB-1742",
        "offline",
        "VM failure",
        "G2"
      ]
    },
    {
      "day": "15",
      "date": "2026-11-15",
      "title": "T1-C: устранён missing Host; T1-D: NT26100 реально исполнила три фазы FOS22000",
      "text": "T1-C: в Winload NT26100 API Set LAB-1742 разрешила импорт statesepext.sys, но recursive LdrpLoadImage вернул 0xC000000F (файл отсутствовал в раннем поиске). T1-D: после размещения оригинального FOS22000 statesepext.sys и обхода вторичного bootstatus gate достигнут NT kernel KD (KiSystemStartup/KdInitSystem), а затем user-mode процесс winlogon.exe (PID 02f4, syscall NtCreateWnfStateName). Три импорта NT26100 Phase0/1/2 в одной загрузке связаны с загруженным PE statesepext (base FFFFF8035EEF0000, RVA 8090/8190/8360). BP доказали реальное выполнение и успешный возврат всех фаз: Phase0 EAX=0 из IoInitSystemPreDrivers, Phase1 EAX=0 из Phase1InitializationIoReady, Phase2 EAX=0 из WNF callback. Все входы имели CL=0, CmStateSeparationEnabled=0. !reg hivelist показал стандартные SYSTEM/SOFTWARE/DEFAULT/SECURITY/SAM/BBI/BCD без явных OSBOOT/OSDATA/DEVICES; SYSTEM\\Select Current=1 (ControlSet001). Режим Enabled=1, корректная topology/редиректы, защищённый MainOS и персистентность OSData НЕ подтверждены. На этом этапе Mode Enabled=1 и ранние backing stores ещё не были испытаны; их последующая runtime-проверка вынесена в отдельное событие T1-E от 16.11.2026. Полный протокол: исследование wcos-t1d-nt26100-fos22000-statesepext-runtime-2026-11-15.\n\nИсточник: Существующее событие T1-C/T1-D; исследование wcos-t1d-nt26100-fos22000-statesepext-runtime-2026-11-15; runtime исследование T1-E 2026-11-16\nУровень доказательства: runtime",
      "tags": [
        "T1-C",
        "T1-D",
        "Runtime: 3 Phase SUCCESS",
        "winlogon.exe",
        "Enabled=0",
        "State Separation TBD"
      ],
      "source": "Существующее событие T1-C/T1-D; исследование wcos-t1d-nt26100-fos22000-statesepext-runtime-2026-11-15; runtime исследование T1-E 2026-11-16",
      "evidenceLevel": "runtime"
    },
    {
      "date": "2026-11-16",
      "title": "T1-F: Phase0/REG_LINK успешны; CNG 0x5F — доказанный 64-byte boot entropy vs SYSTEM RNG Seed mismatch",
      "text": "В Hyper-V Gen2 VM Windows11X-26100-SS-Lab01, NT26100 / winload.efi 26100.1742 создана отдельная BCD запись с osdatadevice=partition=D:. Windows дошла до рабочего стола в этом probe до включения Enabled; WinDbg проследил \\OSDataRoot → \\Device\\OSDataDevice → Harddisk1\\Partition2 (D:). Копия FOS22000 OSBOOT.hiv (65536 байт, SHA256 9951E7FAA6DF5E5A05CD444099427C67898F28DD5C85FF4422890E107E9B8AF8) находится в D:\\Windows\\System32\\config\\OSBOOT. В Enabled=1 boot winload успешно выполнил OslAttachHiveToLoaderBlock для DEVICES и OSBOOT (EAX=0, OslOsBootHiveHandle FFFFFFFF→2), передал управление NT ядру, а !reg hivelist и !reg querykey подтвердили самостоятельные доступные kernel hives OSBOOT и DEVICES. Вход FOS22000 statesepext!ExpInitializeStateSeparationPhase0 реально вызван NT26100 с CL=1, DL=0; nt!CmStateSeparationEnabled=1. Функция вернула EAX=C0000034 STATUS_OBJECT_NAME_NOT_FOUND; nt!IoInitSystemPreDrivers по дизассемблированию выбирает IopInitFailCode=0x13 и failure path (фактический переход после breakpoint не был пройден). В текущем LAB SYSTEM\\ControlSet001\\Control\\StateSeparation содержит только Policy: KeyRedirectionLinks отсутствовал. Из оригинальной запущенной Factory OS22000 пользователь read-only `reg query` проверил два правила с KernelLink=1: AccessibilityLink (SourceNtPath/TargetNtPath/TargetSubKeyPath REG_SZ, KernelLink REG_DWORD 1) и ComputerName (те же REG_SZ, KernelLink REG_DWORD 1, AlwaysEnabled REG_DWORD 1). Это проверенные исходные значения, но НЕ доказательство успешного переноса в NT26100. User сообщил, что восстановил контрольную точку лабораторной VM; точный snapshot и post-restore Enabled/BCD/OSBOOT ещё необходимо проверить read-only. Не считать эксперимент успешной WCOS: Enabled Phase0 не завершилась, Phase1/2 Enabled=1, split registry, MainOS RO, persistence, trusted CI и servicing не доказаны. Полный протокол: wcos-t1e-nt26100-osdata-osboot-enabled-phase0-2026-11-16. Задачи G3/G4/G5/G6 не закрыты.\n\nИсточник: Live user WinDbg/PowerShell transcript T1-E (2026-11-15/16); original FOS22000 reg query AccessibilityLink/ComputerName; user confirmation checkpoint restored; wcos-t1e-nt26100-osdata-osboot-enabled-phase0-2026-11-16\nУровень доказательства: runtime T1-F (следующий boot): универсальный LAB установщик по user Activate-логу подтвердил SHA256 всех трёх Payload/staged файлов, 2/2 оригинальных KeyRedirectionLinks и подготовил Enabled=1/one-shot BCD. Live WinDbg: nt kernel base FFFFF803D5E00000; IAT nt+0x145370→FFFFF80367BB8090 (FOS22000 statesepext!ExpInitializeStateSeparationPhase0), CL=1, DL=0, CmStateSeparationEnabled=1; в kernel registry видны AccessibilityLink и ComputerName и самостоятельный OSBOOT hive. Впервые gu из Phase0→caller nt!IoInitSystemPreDrivers+0x92e вернул EAX=00000000 STATUS_SUCCESS, а не T1-E C0000034. Это доказанный успех Enabled Phase0, но ещё не доказаны созданные REG_LINK/их backing, Phase1/2, завершённая загрузка, MainOS RO, persistence или наличие нового checkpoint до Activate. Исследование: wcos-t1f-nt26100-enabled-phase0-success-2026-11-16. G3/G4/G5/G6 остаются открытыми.\n\nИсточник: wcos-t1e-nt26100-osdata-osboot-enabled-phase0-2026-11-16; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16; live user WinDbg T1-F 2026-11-16\nУровень доказательства: runtime Последующий read-only WinDbg после успешной Phase0 подтвердил ДВА РЕАЛЬНЫХ REG_LINK в SYSTEM: ControlSet001\\Control\\ComputerName → \\REGISTRY\\MACHINE\\OSBOOT\\SYSTEM\\CurrentControlSet\\Control\\ComputerName и SYSTEM\\Accessibility → \\REGISTRY\\MACHINE\\OSBOOT\\System\\Accessibility. Оба target key находятся в самостоятельном OSBOOT Hive ffffb184742d9000, source — SYSTEM Hive ffffb184742dd000. Это прямое доказательство live kernel-registry перенаправления двух ключей, а не только EAX=0. Готовность Phase1/Phase2, полноценный reboot, MainOS RO и OSData persistence остаются недоказанными. Дополнение к исследованию wcos-t1f-nt26100-enabled-phase0-success-2026-11-16.\n\nИсточник: WinDbg T1-F, четыре !reg querykey после EAX=0; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16\nУровень доказательства: runtime Следующий блокер T1-F после успешной Phase0: breakpoint на FOS statesepext Phase1 (IAT nt+0x145368→FFFFF80367BB8190) НЕ достигнут; ядро остановилось с 0x5F SECURITY_INITIALIZATION_FAILED. Полный !analyze -v даёт FAILURE_BUCKET_ID 0x5F_cng!CheckSeedfileValue, стек cng!CheckSeedfileValue→GetBootEntropy→InitializeMasterPrngSystem→DriverEntry→nt boot driver init; nt!IopInitFailCode=0. Это конкретный отказ CNG boot entropy/seedfile на текущей стадии, но причина проверки и связь OSBOOT/RNG пока НЕ доказаны. Не редактировать seed и не считать State Separation полностью работающей. Протокол добавлен в wcos-t1f-nt26100-enabled-phase0-success-2026-11-16.\n\nИсточник: User 324-line WinDbg log on 2026-11-16; research wcos-t1f-nt26100-enabled-phase0-success-2026-11-16\nУровень доказательства: runtime Дополнительная реконструкция cng!GetBootEntropy по live disassembly: обычная ветка считывает boot entropy records через ZwQuerySystemInformation(0x75) в буфер 0x448, перебирает до 10 элементов по 0x68 байт и для записи ID=1 вызывает cng!CheckSeedfileValue, которая сравнивает ожидаемое состояние с фактически открытым registry SYSTEM\\RNG\\Seed (ReadSeed читает 0x4C байт, сопоставляет присутствие, 64-байтный payload). Условие, которое не прошло и породило 0x5F, пока НЕ определено. Отдельная trusted environment ветка присутствует. Причинность с Phase0/OSBOOT не доказана. Исследование дополнено: wcos-t1f-nt26100-enabled-phase0-success-2026-11-16.\n\nИсточник: WinDbg GetBootEntropy transcript user 2026-11-16; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16\nУровень доказательства: runtime Новый контрольный факт пользователя: на обычной Windows без переноса файлов/ульев/системных компонентов установка только StateSeparation\\Policy\\Enabled=1 тоже воспроизводит SECURITY_INITIALIZATION_FAILED (0x5F); отдельного минимального WinDbg stack пока не предъявлено. Интернет-верификация точного совпадающего публичного отчёта не нашла; NtDoc m417z документирует, что Enabled отражается в nt!CmStateSeparationEnabled и KUSER_SHARED_DATA и на обычной ОС включается трудно. Microsoft описывает включение State Separation как feature сборки Factory OS. Следствие: T1-F 0x5F нельзя априори связывать с REG_LINK, OSBOOT или FOS компонентами; нужен чистый A/B анализ stack для Enabled0 vs Enabled1. Исследование wcos-t1f-nt26100-enabled-phase0-success-2026-11-16 обновлено.\n\nИсточник: User 2026-11-16 baseline Policy Enabled=1 repro; NtDoc KUSER_SHARED_DATA; Microsoft Factory OS State Separation and feature matrix; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16\nУровень доказательства: runtime T1-F после checkpoint restore + Activate, повторная KD трассировка CNG до BugCheck: после ReadSeed EAX=1, expected state/type DWORD [RDI+10h]=4, статус записи [RDI+14h]=C000009E (STATUS_DEVICE_POWER_FAILURE), expected payload length [RDI+20h]=0x40. На остановке сразу после memcmp в cng!CheckSeedfileValue+0x67 EAX=FFFFFFFF (NOT EQUAL); по дизассемблированию далее EBX обнуляется и вызывается KeBugCheck(0x5F). Точно доказан непосредственный механизм отказа — несовпадение 64 байт ожидаемой записи boot entropy с успешно прочитанным SYSTEM\\RNG\\Seed. Почему байты расходятся и какова роль C000009E/Enabled=1, пока НЕ доказано. Не изменять криптографические seeds и не считать Phase1 достигнутой. Исследование обновлено: wcos-t1f-nt26100-enabled-phase0-success-2026-11-16.\n\nИсточник: User WinDbg live T1-F post ReadSeed and post memcmp registers, 2026-11-16; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16\nУровень доказательства: runtime",
      "tags": [
        "runtime",
        "ИИ"
      ],
      "source": "User WinDbg live T1-F post ReadSeed and post memcmp registers, 2026-11-16; wcos-t1f-nt26100-enabled-phase0-success-2026-11-16",
      "evidenceLevel": "runtime"
    },
    {
      "date": "2026-11-17",
      "title": "T1-G/H/I: CNG 0x5F исправлена, Phase1 C0000034, подготовлена HiveRedirectionList",
      "text": "Пользователь собрал 948-строчный read-only WinDbg log T1G-CNG-CurrentBoot_488c_2026-11-17_17-56-08-513.log на LAB NT26100.1742, cng.sys 26100.1150, оригинальном FOS22000 statesepext.sys. Enabled=1, отдельный OSBOOT/DEVICES и два SYSTEM REG_LINK в OSBOOT повторно подтверждены; Phase1 ещё не исполнялась. На cng!CheckSeedfileValue+0x67 после memcmp EAX=1, EBX=1 (ещё не обнулён), что, как и предыдущий EAX=FFFFFFFF, означает НЕРАВЕНСТВО 64-байтной boot entropy записи и SYSTEM\\RNG\\Seed. В метаданных boot entropy ResultCode=4, ResultStatus=C000009E (STATUS_DEVICE_POWER_FAILURE), EntropyLength=0x40. Дизассемблирование nt!RtlGetPersistedStateLocation выявило проверку nt!Feature_3462037821__private_reporting+0x8, однако её текущее значение и выбранный mapping path в момент вызова CNG ещё не пойманы. Исходная причина от Enabled=1 НЕ установлена; пользователем отдельно подтверждено, что один DWORD Enabled=1 на официальной Windows тоже вызывает 0x5F — повтор чистой установки не требуется. Никаких изменений Seed или bypass CNG. Research wcos-t1g-nt26100-cng-readonly-log-2026-11-17.\n\nИсточник: User T1-G WinDbg log T1G-CNG-CurrentBoot_488c_2026-11-17_17-56-08-513.log; live registers after cng memcmp 2026-11-17; wcos-t1g-nt26100-cng-readonly-log-2026-11-17\nУровень доказательства: runtime\n\nT1-G: доказан точный источник несовпадения CNG — boot entropy = OSBOOT RNG, CNG читает SYSTEM RNG\nВ live WinDbg T1-G при Enabled1 и остановке cng!CheckSeedfileValue+0x67 пользователь вывел по 64 байта expected boot entropy (@rdi+24), OSBOOT\\RNG\\Seed payload (+0xC от начала REG_BINARY) и SYSTEM\\RNG\\Seed payload. Все 64 байта expected на 100% совпали с OSBOOT, SYSTEM имеет другой набор. В этом boot CNG kernel handle открыт на \\REGISTRY\\MACHINE\\SYSTEM\\RNG, RtlGetPersistedStateLocation с CngRng использует fallback, потому что RedirectionMap\\Keys/Files в текущей системе отсутствуют; cached guard=01. Исходная FOS 22000 имеет Keys\\CngRng SourcePath SYSTEM\\RNG, TargetPath OSBOOT\\RNG, TargetNtPath \\Registry\\Machine\\OSBOOT\\RNG. Это прямое доказательство непосредственного источника mismatch, а не ещё доказанное исправление. Следующая цель: восстановимый минимальный тест T1-H только CngRng (+ пустой root Files при необходимости), без массового переноса 459+62+81 rules и без изменения Seed. User-reported stock Enabled1 -> 0x5F остаётся отдельным фактом, соответствующий clean stack не сравнивали. Источник исследования wcos-t1g-nt26100-cng-readonly-log-2026-11-17. Raw seed bytes сознательно не публикуем.\n\nИсточник: User T1-G WinDbg three 64-byte db outputs 2026-11-17; !reg OSBOOT/SYSTEM RNG and !handle; original FactoryOS-22000-StateSeparation-runtime-map.json CngRng\nУровень доказательства: runtime\n\nT1-H — впервые совпали все 64 байта Seed в CNG при Enabled=1\nПосле создания на VM Windows11X-26100-SS-Lab01 минимальной карты SYSTEM\\ControlSet001\\Control\\StateSeparation\\RedirectionMap\\Keys\\CngRng (SourcePath=SYSTEM\\RNG, TargetPath=OSBOOT\\RNG, TargetNtPath=\\Registry\\Machine\\OSBOOT\\RNG) и контейнера RedirectionMap\\Files, пользователь выполнил Activate, загрузился под KD и остановился на cng!CheckSeedfileValue+0x67. На этой инструкции после memcmp EAX=0: 64 байта теперь совпадают (в T1-G EAX=1 mismatch, T1-F EAX=FFFFFFFF mismatch). Кэш-байт nt!Feature_3462037821__private_reporting+8 =00 вместо 01. Новый CNG seed key handle FFFFFFFF800000F8, реальный путь handle пока НЕ подтверждён (следующий !handle). Важно: изменение включало добавление CngRng И root Files, поэтому строго нельзя приписать успех только одному изменению без изолирующего теста. CNG ещё не продолжена, Phase1 и полноценная загрузка не доказаны. Исследование wcos-t1h-nt26100-cng-success-minimal-cngrng-map-2026-11-17. Не менять seed и не обходить CNG.\n\nИсточник: User live WinDbg after targeted T1-H Activate, 2026-11-17, nt26100 cng post-memcmp register EAX0; prior T1-G EAX1, CngRng orig FOS rule\nУровень доказательства: runtime\n\nT1-H: NT26100 Enabled1 — успешный CNG и достигнута настоящая statesepext Phase1\nПосле подтверждения 64-байтного равенства CNG при минимальной RedirectionMap\\Keys\\CngRng (EAX=0) и CNG handle на \\REGISTRY\\MACHINE\\OSBOOT\\RNG пользователь поставил bp /1 statesepext!ExpInitializeStateSeparationPhase1; g. KD остановился в самом начале оригинальной FOS22000 statesepext!ExpInitializeStateSeparationPhase1 (RIP FFFFF80705768190, mov rax,rsp) при NT26100.1742 с Enabled=1. Это прямое доказательство достижения Phase1 ENTRY, а не лишь IAT. Возврат Phase1, Phase2 и завершение загрузки НЕ проверены. Следующий read-only лог rcx,rdx,kv затем gu, eax,ln @rip. Исследование wcos-t1h-nt26100-cng-success-minimal-cngrng-map-2026-11-17.\n\nИсточник: User live WinDbg 2026-11-17: Phase1 breakpoint hit after T1-H CngRng and successful CNG; Windows research id wcos-t1h-nt26100-cng-success-minimal-cngrng-map-2026-11-17\nУровень доказательства: runtime\n\nT1-H: Phase1 FOS22000 на NT26100 возвращает C0000034; новая граница — OSData provisioning\nLive KD после успешных CngRng→OSBOOT, CNG EAX0 и входа в FOS22000 statesepext Phase1: `gu` вернул из Phase1 в nt!Phase1InitializationIoReady+0x62; `r eax`=C0000034 STATUS_OBJECT_NAME_NOT_FOUND; стек подтверждает caller nt!Phase1Initialization. `u @rip L12` показал, что NT26100 для отрицательного статуса кроме C00000BB уходит в KeBugCheckEx(0x32) — без вмешательства ожидается PHASE1_INITIALIZATION_FAILED; g не выполнять. Источник ошибки внутри Phase1 пока не определён. Verified static FOS Phase1: sentinel O:\\Windows\\FirstBoot.Complete; при отсутствии подготовка \\OSDataRoot\\Windows\\System32\\Config\\ и SAM/SECURITY/DEFAULT по SYSTEM\\CurrentControlSet\\Control\\HiveRedirectionList. При текущем VM OSData D: возможны missing O: / missing HiveRedirectionList / target folders. Следующий read-only KD: !reg querykey ...\\Control\\HiveRedirectionList; !object \\OSDataRoot; !object \\GLOBAL??\\O:. Исследование wcos-t1h-nt26100-cng-success-minimal-cngrng-map-2026-11-17.\n\nИсточник: User WinDbg r eax C0000034; kv; u @rip L12 at nt!Phase1InitializationIoReady+0x62; previous verified FOS Phase1 static research\nУровень доказательства: runtime\n\nT1-H: установлен пропущенный скриптом Phase1-контракт — пустая HiveRedirectionList\nДополнительные четыре live KD проверки после возврата FOS Phase1 C0000034: SYSTEM\\ControlSet001\\Control\\HiveRedirectionList существует, но Key has no Values; \\OSDataRoot → \\Device\\OSDataDevice → \\ArcName\\multi(0)disk(0)rdisk(1)partition(2) подтверждает binding отдельного диска; \\GLOBAL??\\O: отсутствует. Проанализирован фактический авторский Windows11X-LabSetup-T1H-v1.2.ps1: он подготавливает D: BCD, OSBOOT, StateSeparation KeyRedirectionLinks и Keys\\CngRng, но вообще не содержит HiveRedirectionList, O:\\ или sentinel FirstBoot.Complete; Phase1 зависимость пропущена в скрипте, а не пользователем. По подтверждённому статическому анализу FOS22000 Phase1 при недоступном O: sentinel выполняет provisioning SAM/SECURITY/DEFAULT по HiveRedirectionList и OSDataRoot. Пустой список — сильная гипотеза текущего C0000034, но точная failing kernel API ещё не установлена. Не делать фиктивный marker и не продолжать `g` в BUGCHECK 0x32. Next — read-only reg query HiveRedirectionList на работающей оригинальной FOS22000, затем минимальный T1-I по верифицированным значениям/типам.\n\nИсточник: User T1-H WinDbg !reg HiveRedirectionList; !object OSDataRoot, O:, OSDataDevice; exact source /mnt/data/Windows11X-LabSetup-T1H-v1.2.ps1; original FOS Phase1 static audit\nУровень доказательства: runtime\n\nT1-I: восстановлена оригинальная HiveRedirectionList и собран LabSetup v1.3\nПользователь на работающей Factory OS 22000 выполнил `reg query HKLM\\SYSTEM\\CurrentControlSet\\Control\\HiveRedirectionList /s` и получил 4 значения REG_SZ: \\REGISTRY\\MACHINE\\OSDATA→\\OSDataRoot\\windows\\system32\\config\\OSDATA; \\REGISTRY\\MACHINE\\SAM→...\\SAM; \\REGISTRY\\MACHINE\\SECURITY→...\\SECURITY; \\REGISTRY\\USER\\.DEFAULT→...\\DEFAULT. В T1-H этот ключ у NT26100 существует, но пуст; FOS statesepext Phase1 вернула C0000034. Вынесен точечный T1-I сценарий: /mnt/data/Windows11X-LabSetup-T1I-v1.3.ps1 (SHA256 32F7663836BD9A45210A41CB6C8BB7482CF785D95A772FD0ABAAE877753A5159) и ZIP /mnt/data/Windows11X-T1I-Universal-v1.3.zip: Prepare при Enabled0 добавляет четыре REG_SZ после проверки конфликтов и резервной копии; Audit read-only; Activate требует полный список; сохранены все T1-H CngRng, COM1, BCD, OSData, hashes. Static string/diff/delimiter and zip CRC PASS, Windows PowerShell 5.1 runtime не протестирован. Не запускать на текущей остановленной Enabled1 T1-H; только после подтверждённого отката на Enabled0 и новой host контрольной точки. После T1-I требуется реальное подтверждение Phase1 EAX0, а не предположение.\n\nИсточник: User live FOS22000 HiveRedirectionList reg query; user live NT26100 Phase1 EAX=C0000034 and empty HiveRedirectionList; created verified /mnt/data T1-I scripts/zip\nУровень доказательства: runtime\n\nT1-I: четыре HiveRedirectionList REG_SZ впервые подтвердились runtime вместе с CNG EAX=0\nПосле восстановления LAB VM пользователь выполнил Prepare + Activate на LabSetup T1-I v1.3 и в живой kernel WinDbg остановился на cng!CheckSeedfileValue+0x67: r eax=00000000 (CNG memcmp success), nt!CmStateSeparationEnabled=1, Policy\\Enabled REG_DWORD=1; CNG handle FFFFFFFF800000F8 (путь ещё не проверен в данной загрузке), CngRng 3 REG_SZ точные: SYSTEM\\RNG → OSBOOT\\RNG → \\Registry\\Machine\\OSBOOT\\RNG. HiveRedirectionList содержит все четыре подлинных из FOS22000 значения REG_SZ: OSDATA/SAM/SECURITY/.DEFAULT → \\OSDataRoot\\windows\\system32\\config\\{NAME}. Это доказательство того, что T1-I реально подготовила registry map и не разрушила CNG при Enabled1, но Phase1 entry/return и target files пока НЕ измерены. Отдельная более ранняя загрузка после только Prepare давала пользователю 0x5F без WinDbg; гипотеза о CngRng с Enabled0 пока не проверена. Next !handle FFFFFFFF800000F8, g до существующего Phase1 breakpoint, gu,r eax; не продолжать на fail status.\n\nИсточник: User live kernel WinDbg T1-I cng+0x67 EAX=0, Policy Enabled1, CngRng and HiveRedirectionList querykey 2026-11-17; wcos-t1i-nt26100-fos22000-hive-redirection-list-and-labsetup-2026-11-17\nУровень доказательства: runtime\n\nT1-I: NT26100 Enabled1 впервые успешно завершила оригинальную FOS Phase1 (EAX=0)\nНовый T1-I after Prepare+Activate: CNG CheckSeedfileValue+0x67 memcmp EAX0 при Policy Enabled1 и реальных четырёх HiveRedirectionList REG_SZ. Live breakpoint `statesepext!ExpInitializeStateSeparationPhase1` at FFFFF80110EE8190, `r` показывает RCX=FFFF94894E600001 (CL=1), `kv` — caller nt!Phase1InitializationIoReady+0x62. После `gu` RIP at nt!Phase1InitializationIoReady+0x62, `r eax`=00000000 STATUS_SUCCESS. Это первая доказанная успешная реальная Phase1 с Enabled1 в нашем NT26100/FOS22000 LAB, в отличие от T1-H EAX=C0000034. Успех соседствует с новой HiveRedirectionList, но точная предыдущая failing operation не трассирована. Он НЕ доказывает, что SAM/SECURITY/DEFAULT действительно скопированы, что OSDATA hive загружена, Phase2 Enabled1 вызвана или Windows завершила boot с MainOS RO/persistence. Гейт ai-task-2f27a978139b265158500a53 требует проверить фактические target files и должен оставаться открыт. Старый 0x5F после Prepare-only — отдельный пока необъяснённый опыт. Следующее действие из debugger caller: безопасный checkpoint/пассивные значения, breakpoints on Phase2/KeBugCheckEx, затем продолжение в одной контролируемой загрузке.\n\nИсточник: User WinDbg T1-I 2026-11-17: CNG EAX0, four hive rules, statesepext Phase1 entry CL1; `kv; gu; r eax` -> STATUS_SUCCESS; research wcos-t1i-nt26100-fos22000-hive-redirection-list-and-labsetup-2026-11-17\nУровень доказательства: runtime\n\nT1-I: Phase1 STATUS_SUCCESS и настоящий вход Phase2 с Enabled=1 (NT26100)\nВ живой NT26100.1742 VM после Prepare+Activate и 4 original FOS HiveRedirectionList REG_SZ: cng!CheckSeedfileValue+0x67 EAX=0, CmStateSeparationEnabled=1; !handle FFFFFFFF800000F8 показал CNG registry handle реально \\REGISTRY\\MACHINE\\OSBOOT\\RNG. Затем оригинальная statesepext FOS22000 Phase1 получила CL=1, `gu` вернула в nt!Phase1InitializationIoReady+0x62 с EAX=00000000 STATUS_SUCCESS (T1-H там было C0000034). После установки breakpoints Phase2 + KeBugCheckEx и `g` сработала точка statesepext!ExpInitializeStateSeparationPhase2 (RIP fffff801`10ee8360), RCX=ffffad05a126f301 → CL=1, RDX=fffff8017fcff118, R8=fffff8017fcff128. Phase2 только ВЫЗВАНА, возврат НЕ проверен; initial RAX=0 не означает success. Phase2 относится к WNF path и может быть вызвана неоднократно. Следующий шаг на текущем stop: kv; dd nt!CmStateSeparationEnabled L1; gu; r eax; kv; u @rip L12. Не считать полную WCOS/MainOS RO/OSData persistence доказанными.\n\nИсточник: User WinDbg T1-I 2026-11-17: CNG handle, Phase1 gu EAX0, Phase2 breakpoint+regs; updated wcos-t1i-nt26100-fos22000-hive-redirection-list-and-labsetup-2026-11-17\nУровень доказательства: runtime\n\nT1-I: Phase2 вернула STATUS_SUCCESS и OSDATA hive реально смонтирован на NT26100\nНовый ключевой runtime результат T1-I: после CNG memcmp EAX0, CNG handle реально \\REGISTRY\\MACHINE\\OSBOOT\\RNG, и успешной Phase1 оригинального FOS22000, пользователь остановился на FOS statesepext!ExpInitializeStateSeparationPhase2 с CL1 и CmStateSeparationEnabled1. `kv` подтвердил caller nt!ExpWnfGetNameStoreRegistryRoot (+0x193f0a) через Ntfs!NtfsEdpPolicyChangedWnfCallback в WNF worker (Phase2 вызывается по запросу, не обязательно подряд в boot). `gu` вернул в caller, `r eax`=00000000 STATUS_SUCCESS; дизассемблирование 26100 caller признаёт положительный статус. `!reg hivelist` впервые показывает отдельный OSDATA hive ffffe6875d56f000 с именем \\windows\\system32\\config\\OSDATA; `!reg querykey \\REGISTRY\\MACHINE\\OSDATA` подтвердил настоящий KCB ffffe68761ad3720, KeyNode и подраздел Notifications. OSBOOT, DEVICES, SYSTEM, SOFTWARE, DEFAULT также перечислены. В dump не видно отдельных SAM/SECURITY, а физическое место файлов OSDATA/DEFAULT и persistence пока НЕ доказано. Phase0 Enabled1 EAX0 + REG_LINK были проверены в предыдущей T1-H, не повторялись здесь. Full boot MainOS RO, durable OsData и servicing остаются открыты. Следующий безопасный debugger шаг: `bd 2; bl; g`, оставив nt!KeBugCheckEx BP3, затем зафиксировать достижение UI или новый останов. Работа после Activate может менять состояние — откат базового checkpoint обязателен.\n\nИсточник: User T1-I live WinDbg 2026-11-17 21:19+03 and follow-up: Phase2 gu EAX0, !reg hivelist, !reg querykey \\REGISTRY\\MACHINE\\OSDATA; T1-I research wcos-t1i-nt26100-fos22000-hive-redirection-list-and-labsetup-2026-11-17\nУровень доказательства: runtime",
      "tags": [
        "runtime",
        "ИИ"
      ]
    },
    {
      "day": "18",
      "title": "T1-J/K: исправлен первый SCM OSDATA\\System blocker",
      "text": "Live WinDbg NT26100 Enabled1: в T1-J NtCreateKey для OSDATA\\System\\Services возвращал C0000034 из-за отсутствующего родительского OSDATA\\System. T1-K подготовил минимальный корректный REGF с родителем System; SCM NtCreateKey и следующая проверка persistent root вернули 0. Ранняя цепочка фаз и OSDATA успешна в проверенных точках, полный boot ещё не доказан. Не переносить на этот день достижения T1-L следующего дня.",
      "tags": [
        "T1-J",
        "T1-K",
        "SCM",
        "OSDATA",
        "runtime"
      ],
      "date": "2026-11-18",
      "source": "wcos-2026-11-18-next-chat-handoff-t1k-scm-success",
      "evidenceLevel": "runtime"
    },
    {
      "day": "19",
      "title": "Desktop Enabled1 достигнут; T1-R FOS7 и persistent BCD",
      "text": "После T1-K пользователь сообщил о достигнутом рабочем столе Windows11X NT26100 при экспериментальном Enabled1; Explorer зависал/перезапускался, Settings задерживались, некоторые UWP работали. T1-R v1.9 Stage/Verify перенесла 7 оригинальных FOS22000 Keys rules (17 REG_SZ) + CngRng через backup/restore; PackagedCom source отсутствовал. BCD lab probe закреплён по умолчанию. Результаты не являются независимым end-to-end boot trace, MainOS RO или полным WCOS.",
      "tags": [
        "T1-L",
        "T1-R",
        "FOS7",
        "BCD",
        "desktop"
      ],
      "date": "2026-11-19",
      "source": "wcos-t1l-nt26100-enabled-desktop-explorer-instability-2026-11-19; wcos-2026-11-19-t1x-t1y-next-chat-handoff-iso",
      "evidenceLevel": "runtime"
    },
    {
      "day": "20",
      "title": "Appinfo 203: локализованы SCM и создание процесса",
      "text": "T1-Z/T2-A зафиксировали Win32 203 и Event SCM 7023 у Appinfo; DHCP 2 и WSearch 1067 — отдельные сбои. Чистые PE services/appinfo/profapi 26100 показывают построение окружения и ранние пути ServiceMain. T3-C/F поймали SCM NtCreateUserProcess именно для svchost -k netsvcs -p -s Appinfo; ProgramFiles, ProgramFiles(x86), windir в передаваемой среде присутствовали. Точный первый вызов 203 ещё не был runtime доказан.",
      "tags": [
        "Appinfo",
        "203",
        "SCM",
        "WinDbg",
        "T3-F"
      ],
      "date": "2026-11-20",
      "source": "wcos-t1z-appinfo-service-exit-203-2026-11-20; wcos-t3f-appinfo-env-exact-values-verified-2026-11-20",
      "evidenceLevel": "runtime"
    },
    {
      "day": "21",
      "title": "SystemTemp 203: KernelBase-path и T3-K/T3-L Stage PASS",
      "text": "Статический разбор подлинной KERNELBASE26100.1591 доказал GetTempPath2W LocalSystem+StateSeparation Enabled1 → обязательный SystemTemp, отсутствие которого даёт Win32 203. WPP Appinfo выдала 203; WinDbg нашёл отсутствие SystemTemp в SCM child env. T3-K при Enabled0 подготовила service-specific Environment=SystemTemp=D:\\SystemData\\SystemTemp. T1-R v1.9 FOS7 Stage/Verify 7/7 PASS, ActivatePersistent включила Enabled1 и persistent BCD. T3-L read-only Audit и HARDEN PASS: ACL child SystemTemp только SYSTEM/Admin, но предки D:\\ ещё доступны Authenticated Users Modify. Пост reboot RunAs/Appinfo 203 этим набором НЕ проверены.",
      "tags": [
        "KernelBase",
        "SystemTemp",
        "T3-K",
        "T3-L",
        "FOS7"
      ],
      "date": "2026-11-21",
      "source": "wcos-t3h-kernelbase26100-gettemppath2w-systemtemp-statesep-proven-2026-11-21; wcos-t3k-t1r-activatepersistent-pass-preboot-and-t3l-acl-iso-2026-11-21; wcos-t3l-hardening-runtime-pass-before-first-enabled1-reboot-2026-11-21",
      "evidenceLevel": "runtime"
    },
    {
      "day": "22",
      "title": "Частичная выгрузка настоящего FOS O: изучена",
      "text": "Проверен пользовательский RAR5 FOS_DISK_O.rar с исходного O: Factory OS 22000: 453 записей каталогов, 164 обычных файла, 109262870B данных; все файлы прочитаны без ошибок. Из 37 файловых O:-TargetPath оригинальной карты 31 присутствует в архиве; 6 отсутствуют в частичном снимке. Есть O:\\SystemData\\SystemTemp, но нет полных основных ульев и NTFS ACL. Прямое копирование O: в экспериментальный D: 26100 рискованно; план — инвентаризация D: через ISO на отдельной VM копии.",
      "tags": [
        "Factory OS",
        "O:",
        "OSData",
        "RAR",
        "audit"
      ],
      "date": "2026-11-22",
      "source": "wcos-fos-disk-o-rar-live-partial-export-617-entries-31-of-37-file-paths-2026-11-22",
      "evidenceLevel": "static_observation"
    },
    {
      "day": "23",
      "title": "WinDbg дошла до ядра; после перезапуска хоста Windows11X снова на Desktop",
      "text": "В начале 23.11 пользователь сообщил о повторных переходах в Recovery при опытах с T1-R v1.7/1.8/1.9. Живой WinDbg подтвердил загрузку winload NT26100 и переход в Kernel Debugger (начальная nt!DebugService2+0x5), что не является ошибкой само по себе. Позже пользователь перезагрузил хост Hyper-V: по его прямому сообщению Recovery больше не повторялась, Windows11X опять находилась на Desktop. Причина временного сбоя не установлена; инцидент не считаем активным блокером, пока не воспроизведётся снова. Не путать подтверждённый Desktop с доказанной MainOS RO и полной State Separation.",
      "tags": [
        "Desktop",
        "Hyper-V",
        "winload",
        "NT26100",
        "user-reported"
      ],
      "date": "2026-11-23",
      "source": "User WinDbg live transcript 2026-11-23; historical wcos-t3i-confirmed-bootdebugger-instead-of-nt-kernel-after-boot-2026-11-21",
      "evidenceLevel": "runtime"
    },
    {
      "date": "2026-11-24",
      "title": "Desktop, Appinfo Running и оставшийся Explorer AppHangB1",
      "text": "Пользователь подтвердил стабильную панель задач, исчезновение общих лагов и рабочий RunAs после T3-K/T3-L. Более поздние скриншоты CoreLab v0.1 показали Appinfo Running и WER 1001 AppHangB1 для Explorer. Hyper-V clipboard/Enhanced Session учитываются отдельно. CoreLab v0.2 подготовлен и проверен офлайн; гостевой запуск ещё не подтверждён. Гостевые часы расходятся с внешней датой, поэтому события нельзя без проверки времени переносить на 25 ноября.",
      "tags": [
        "USER REPORT",
        "RUNTIME SCREENSHOT",
        "Appinfo Running",
        "Explorer AppHangB1",
        "ISO OFFLINE"
      ]
    }
  ],
  "terms": [
    [
      "WCOS / Core OS",
      "Архитектура Windows с отделённой неизменяемой системой и изменяемыми данными. Здесь речь о реальном раннем устройстве загрузки, хранения и обслуживания."
    ],
    [
      "MainOS",
      "Том с основной системой. В эталонной FOS это M:, на котором наблюдался XRo. Одно имя тома не доказывает защиту от записи."
    ],
    [
      "OSData",
      "Отдельное место для изменяемого системного состояния, части файлов и реестра. В изученной FOS — O:."
    ],
    [
      "BSP",
      "Дополнительный системный раздел. В FOS BCD явно указывал bspdevice=B:. Его точная роль в будущем 26100 требует своей конфигурации."
    ],
    [
      "OSBOOT / DEVICES",
      "Ранние реестровые ульи Factory OS. В NT26100 T1-E/H WinDbg подтвердил реальное подключение OSBOOT и DEVICES winload и наличие отдельных kernel hives; позже T1-I показала OSDATA. Полнота backing/persistence не доказана."
    ],
    [
      "API Set",
      "Таблица, по которой имя системного контракта превращается в имя DLL или SYS, которое загрузчик попробует загрузить."
    ],
    [
      "V6 и embedded V7",
      "В исходной современной схеме Windows 26100 встречались V6 и embedded V7; прежний dual V6+V7 эксперимент T1-B завершился ошибкой композиции C00000E4. Рабочая LAB-1742 — модифицированная базовая схема V6 с 974 контрактами и двумя Host; не утверждать, что она изменяет оба формата."
    ],
    [
      "Host",
      "Файл, которому соответствует API Set контракт. Имя Host в файле ещё не доказывает, что файл принят и загружен."
    ],
    [
      "SEALED",
      "Флаг, ограничивающий наложение расширения на существующий контракт. Он не запрещает Host, который уже есть в самой базовой схеме."
    ],
    [
      "BaseApiSetSchema",
      "Параметр, по которому winload выбирает альтернативный базовый PE схемы. Это не то же, что ApiSetSchemaExtensions."
    ],
    [
      "Phase0 / Phase1 / Phase2",
      "Три вызова расширения State Separation. Первые два ранние, Phase2 может вызываться позже по требованию WNF."
    ],
    [
      "IAT",
      "Таблица адресов функций, на которые реально указывают импорты ядра. Живой IAT показывает привязку лучше, чем найденная строка."
    ],
    [
      "INIT",
      "Секция кода инициализации. Для нового import dependency исследованное правило обычно сохраняет INIT, но не закрывает все unload/discard пути."
    ],
    [
      "Code Integrity / CI",
      "Проверка доверия загрузочного образа. У новой модифицированной схемы Authenticode показывает HashMismatch."
    ],
    [
      "WinDbg",
      "Отладчик Windows. В старом опыте его присутствие позволило загрузчику допустить изменённую схему после предупреждения."
    ],
    [
      "RUNTIME / STATIC / OFFLINE",
      "Runtime — наблюдение в конкретной загрузке; static — проверка байтов; offline — проверка парсером. Эти уровни нельзя смешивать."
    ],
    [
      "CngRng / CNG 0x5F",
      "Оригинальное правило Factory OS: StateSeparation\\RedirectionMap\\Keys\\CngRng направляет persisted-state CNG из SYSTEM\\RNG в OSBOOT\\RNG. В NT26100 T1-H это устранение конкретного 0x5F подтверждено runtime."
    ],
    [
      "HiveRedirectionList",
      "SYSTEM\\CurrentControlSet\\Control\\HiveRedirectionList содержит четыре оригинальные REG_SZ направления для OSDATA, SAM, SECURITY и .DEFAULT в OSDataRoot. T1-H была пуста, после переноса T1-I при Enabled=1 Phase1 вернула EAX0, но фактические backing каждого целевого улья и сохранность не доказаны."
    ],
    [
      "State Separation",
      "Разделение неизменяемой системы и изменяемого состояния. В проекте уже исполняются ранние фазы и достигнут LAB Desktop, но полная защита MainOS и persistence кандидата 26100 ещё не приняты."
    ],
    [
      "Core gates",
      "Критические проверки приёмки настоящей Core OS. Старое 0/7 — результат postboot-аудита 11.11.2026; точного JSON с семью пунктами нет в текущем наборе. Поздние LAB-результаты не пересчитывали этот аудит. Не путать с восемью этапами G0–G7."
    ],
    [
      "G0–G7",
      "Восемь этапов рабочего плана сайта: от исходной точки до оболочки и приложений. Их задачи и галочки — журнал проекта, а не протокол старых семи Core gates и не процент готовности ОС."
    ],
    [
      "LAB / PoC",
      "LAB — лабораторная конфигурация, PoC — опыт, проверяющий конкретную возможность. Успех опыта относится к его версиям, условиям и критерию. Рабочий Desktop с отладочным допуском пока не равен готовому продукту."
    ],
    [
      "Enabled=1",
      "Включённая политика State Separation в проверяемой конфигурации. Значение флага не доказывает исполнение всех фаз, корректность redirect, защищённую MainOS или persistence: нужны отдельные наблюдения."
    ],
    [
      "OSDataRoot / OSDataDevice",
      "Имена объектов, через которые выбирается изменяемое хранилище. В T1-H цепочка была прослежена до D: Disk1/Partition2. Буква тома и путь объекта не заменяют проверку физического backing каждого улья."
    ],
    [
      "Backing store",
      "Файл и физическое устройство, в которых реально хранится состояние. Наличие OSDATA в списке ульев доказывает подключение, но для полного результата нужно связать его с конкретным файлом и томом."
    ],
    [
      "Registry hive / улей",
      "Файл и загруженная структура реестра, например SYSTEM или OSDATA. Подключить отдельный улей, перенаправить ключ в него и доказать сохранение после reboot — разные проверки."
    ],
    [
      "REG_LINK",
      "Специальный тип связи в реестре. В наших опытах проверялись ссылки из SYSTEM в OSBOOT. Такая ссылка — механизм маршрутизации ключа; её наличие не доказывает все файловые перенаправления."
    ],
    [
      "RedirectionMap",
      "Набор правил перенаправления State Separation. В исследованиях есть registry rules и правило CngRng. Подготовленный список и фактическая запись по целевому пути проверяются отдельно."
    ],
    [
      "FOS7 / Stage / Verify",
      "Семь оригинальных FOS registry rules в T1-R v1.9; проверены 17 REG_SZ. Stage подготавливает конфигурацию, Verify сверяет её. 7/7 означает успешную проверку правил, а не семь пройденных Core gates."
    ],
    [
      "ActivatePersistent",
      "Действие лабораторного инструмента T1-R, фиксирующее выбранную конфигурацию Enabled1 и BCD. PASS этого шага не означает, что последующая загрузка уже состоялась или состояние пережило reboot."
    ],
    [
      "SCM / services.exe",
      "Service Control Manager запускает и сопровождает службы. T1-K прошла конкретную проверку создания OSDATA\\System\\Services; это сняло один барьер к рабочему столу, но не доказывает работу каждой службы."
    ],
    [
      "Appinfo / RunAs",
      "Appinfo участвует в повышении прав через UAC. Ранее наблюдалась ошибка 203, после подготовки SystemTemp пользователь подтвердил RunAs, поздний скриншот — Appinfo Running. Обычная новая LAB-веха, не полная приёмка Core OS."
    ],
    [
      "SystemTemp / GetTempPath2W",
      "SystemTemp задаёт временный путь для системных процессов. В исследованном KernelBase 26100 путь при LocalSystem + StateSep Enabled1 оказался важен для Appinfo. Общий контракт Microsoft и конкретная ветка нашей сборки не должны смешиваться."
    ],
    [
      "Environment службы",
      "Отдельное окружение, которое получает запускаемый процесс службы. В T3-K SystemTemp задана только для Appinfo. Наличие переменной в пользовательской консоли не доказывает её наличие у Appinfo."
    ],
    [
      "Win32 error 203",
      "ERROR_ENVVAR_NOT_FOUND: не найдена переменная окружения. Код сам по себе не говорит, какая переменная отсутствует. В нашем Appinfo потребовались WPP, разбор KernelBase и чтение окружения конкретного запуска."
    ],
    [
      "ACL / наследование прав",
      "Список разрешений объекта и правила их получения от родителя. T3-L защитила сам SystemTemp, но родительские D:\\ и D:\\SystemData оставались с Authenticated Users Modify; защищённость всей цепочки пути этим не закрыта."
    ],
    [
      "SYSTEM / LocalSystem",
      "Привилегированная системная учётная запись. Службы с ней могут получать другое окружение и ветки API, чем обычный пользователь. Поэтому успешная пользовательская проверка не всегда воспроизводит сбой службы."
    ],
    [
      "Persistence",
      "Сохранение нужного изменяемого состояния после перезагрузки. Нужен цикл запись → reboot → чтение с проверкой физического места хранения. Наличие D: после загрузки недостаточно."
    ],
    [
      "MainOS RO / enforcement",
      "RO — read-only. Enforcement означает реальный запрет недопустимых изменений, а не только название раздела или флаг. В кандидате NT 26100 требуются отдельные позитивные и негативные тесты записи."
    ],
    [
      "Servicing / reset / recovery",
      "Servicing — обслуживание и обновления системы; reset — возврат к исходному состоянию по заданным правилам; recovery — восстановление после сбоя. Успешный Desktop не подтверждает эти сценарии."
    ],
    [
      "Checkpoint / rollback",
      "Checkpoint фиксирует состояние VM, rollback возвращает к известной конфигурации. Нужно знать происхождение снимка и проверять возврат; название старого snapshot не гарантирует восстановимость нынешнего опыта."
    ],
    [
      "Воспроизводимый boot trace",
      "Единый журнал одной загрузки с VM, версиями, настройками, порядком событий и результатом. Отдельные PASS из разных загрузок полезны, но не составляют автоматически один непрерывный успешный boot."
    ],
    [
      "Secure Boot",
      "Механизм доверия ранней загрузки. Его состояние нужно измерять отдельно от CI, тестовой подписи и наличия WinDbg. В текущих опубликованных результатах штатная доверенная загрузка модифицированного набора не доказана."
    ],
    [
      "Authenticode / HashMismatch",
      "Подпись связывает издателя с определёнными байтами файла. HashMismatch означает, что проверяемые байты не совпадают с подписанными. Оригинальная Microsoft-подпись не становится действительной после изменения PE."
    ],
    [
      "Boot debugger / kernel debugger",
      "Первый наблюдает загрузчик, второй — запущенное ядро. После появления Desktop старая сессия WinDbg может всё ещё быть Boot Debugger; в T3-I это подтвердили vertarget и отсутствующий nt."
    ],
    [
      "ABI / IAT / совместимость версий",
      "ABI описывает способ вызова, структуры и ожидания компонентов. Живые адреса IAT доказывают привязку функции, но не всю семантическую совместимость Host 22000 с ядром 26100."
    ],
    [
      "WNF",
      "Windows Notification Facility — механизм уведомлений. В исследованной цепочке запрос корня WNF мог вызвать Phase2 позже по необходимости. Её отсутствие на раннем boot не доказывает, что привязка всегда сломана."
    ],
    [
      "ETW / WPP",
      "Механизмы трассировки событий Windows. ETW показала вызовы Appinfo ServiceMain, WPP — цепочки с кодом 203. Время и контекст событий нужны, чтобы отличать причину от соседнего сообщения."
    ],
    [
      "WER / AppHangB1",
      "Windows Error Reporting фиксирует отчёты о проблемах. AppHangB1 в наших скриншотах относится к зависанию Explorer; это не доказанный crash и не установленный виновный модуль. Повторные события с одним Report Id не считаются отдельными зависаниями."
    ],
    [
      "Hyper-V Enhanced Session",
      "Расширенный сеанс VMConnect использует RDP-возможности гостя и настройки хоста. Его проблемы и буфер обмена учитываются отдельно от Explorer и State Separation."
    ],
    [
      "PowerShell Direct / Copy-VMFile",
      "Разные интеграционные возможности Hyper-V: PowerShell Direct связан с vmicvmsession, передача файла с хоста — с vmicguestinterface. Статус одной службы не доказывает исправность расширенного сеанса."
    ],
    [
      "User report / скриншот / лог",
      "Сообщение пользователя подтверждает наблюдавшийся им результат. Скриншот фиксирует видимые значения; лог — записанную последовательность. На сайте эти типы указаны отдельно, чтобы не выдавать одно за другое."
    ],
    [
      "CoreLab v0.1 / v0.2",
      "Диагностические ISO проекта. Для v0.1 есть скриншоты из гостя; v0.2 добавляет аудит Explorer и проверен офлайн. Подготовленный ISO сам по себе не исправляет ОС и не означает успешный гостевой запуск."
    ],
    [
      "SHA-256 / идентичность артефакта",
      "Хеш помогает понять, тот ли файл исследуется. Он не показывает, безопасен ли файл, совместим ли он с системой и принят ли его сертификат. SHA на главной относится к базовой LAB-схеме, а не к последнему CoreLab ISO."
    ],
    [
      "VAIL",
      "Virtual Application Integrated Locally: виртуализированный контейнер для Win32-приложений на WCOS-хосте. Окна приложений передаются в интерфейс основной системы. Для Windows 11X это запланированный слой; рабочий VAIL на NT 26100 пока не подтверждён."
    ],
    [
      "Win32-host / целевой отказ от прямого запуска",
      "В целевой модели Windows 11X обычные пользовательские Win32-приложения должны исполняться в VAIL, а не напрямую в основной ОС. Это задача состава образа и зависимостей; рабочий Desktop в текущем LAB сам по себе перехода не доказывает."
    ]
  ],
  "architecture": {
    "fos": [
      {
        "title": "Boot manager",
        "short": "BCD выбирает M:, O: и B:",
        "detail": "В живой Factory OS BCD явно связывает MainOS=M:, OSData=O:, BSP=B:. Это одна конкретная работающая система.",
        "evidence": "RUNTIME"
      },
      {
        "title": "winload 22000",
        "short": "Подключает ранние источники",
        "detail": "Загрузчик использует условные пути OSBOOT/DEVICES и формирует данные для ядра. Полный producer graph некоторых guards ещё открыт.",
        "evidence": "STATIC"
      },
      {
        "title": "API Set + Host",
        "short": "State → statesepext.sys",
        "detail": "Исходная FOS схема содержит настоящий Host, а WinDbg видел загруженный statesepext и живые адреса трёх фаз.",
        "evidence": "RUNTIME"
      },
      {
        "title": "Phase0 / 1 / 2",
        "short": "Реальная работа расширения",
        "detail": "Phase0 работает с registry links, Phase1 — с частью файлов ульев, Phase2 может выполнять WNF перенос по требованию.",
        "evidence": "STATIC"
      },
      {
        "title": "MainOS / OSData",
        "short": "M: защищён · O: изменяем",
        "detail": "XRo наблюдался на M: и B:, OSDataRoot дошёл до O:. Отдельные тесты persistence прошли; универсальность всех правил не заявлена.",
        "evidence": "RUNTIME"
      }
    ],
    "nt": [
      {
        "title": "Boot manager",
        "short": "BCD OSData=D: → Disk1 Partition2",
        "detail": "В T1-H \\OSDataRoot→\\Device\\OSDataDevice→ARC rdisk1 partition2, отдельное раннее устройство из BCD osdatadevice=D:. Полная storage-схема WCOS и BSP не доказаны.",
        "evidence": "RUNTIME"
      },
      {
        "title": "winload 26100",
        "short": "winload реально подключил OSBOOT/DEVICES",
        "detail": "T1-E/H: winload 26100.1742 реально подключил OSBOOT и DEVICES; !reg hivelist и !reg querykey в ядре показали самостоятельные hives. Дополнительно T1-I подтвердила OSDATA. Это не означает полноценную карту backing stores или защищённый MainOS.",
        "evidence": "RUNTIME"
      },
      {
        "title": "API Set 26100: два лабораторных кандидата",
        "short": "API Set LAB + оригинальный FOS22000 Host работают",
        "detail": "Оригинальный FOS22000 statesepext.sys связан с IAT NT26100; T1-D три фазы EAX0 с Enabled0, T1-F/H/I ранние callback с Enabled1 и CNG PASS. T1-R v1.9 подготовила CngRng плюс 7 оригинальных FOS правил (17 REG_SZ), но нативный Host26100, доверенная CI и обслуживание не подтверждены.",
        "evidence": "RUNTIME"
      },
      {
        "title": "Phase0 / 1 / 2",
        "short": "Phase0/1/2 измерены · Desktop и Appinfo достигнуты",
        "detail": "T1-F/H: Phase0 EAX0 при Enabled1; T1-I: Phase1/2 EAX0 и OSDATA. Это разные загрузки. Позже T1-K прошла конкретную SCM-проверку, T1-L достигла Desktop по сообщению пользователя, а 24.11 RunAs работает и Appinfo Running видна на скриншоте. Explorer AppHangB1 остаётся. Нужен единый воспроизводимый trace; полный Core storage этим не доказан.",
        "evidence": "RUNTIME"
      },
      {
        "title": "Core storage",
        "short": "OSData=D: подготовлен · MainOS RO и persistence открыты",
        "detail": "WinDbg подтвердил OSDataRoot на отдельном D: Disk1/Part2 и реальные OSBOOT/DEVICES/OSDATA hives; T1-R v1.9 Stage/Verify 7/7 создала офлайн OSDATA candidate. Это доказывает подготовку и части ранней привязки, но не физическое расположение всех системных данных, Storage Spaces/BSP, безопасные ACL, State Separation всех файлов/registry, сохранность после reboot, MainOS RO, CI/servicing.",
        "evidence": "UNKNOWN"
      }
    ],
    "volumes": [
      {
        "letter": "M:",
        "title": "MainOS · система",
        "text": "Основные файлы Windows. XRo наблюдался на этом томе, одна запись была отвергнута."
      },
      {
        "letter": "O:",
        "title": "OSData · изменяемое",
        "text": "На этот том указывает доказанная цепочка OSDataRoot одной FOS. Здесь сохранялись отдельные данные."
      },
      {
        "letter": "B:",
        "title": "BSP · ранний раздел",
        "text": "Он явно указан в BCD FOS как bspdevice, XRo также наблюдался на B:."
      }
    ],
    "phases": [
      {
        "label": "PHASE 00",
        "title": "Подготовка реестра",
        "text": "Работа с redirection links, деревьями ключей и ранней политикой.",
        "when": "раннее ядро"
      },
      {
        "label": "PHASE 01",
        "title": "Подготовка файлов состояния",
        "text": "Оригинальный FOS код может копировать отдельные hive файлы в OSData.",
        "when": "позже при boot"
      },
      {
        "label": "PHASE 02",
        "title": "Запрос по необходимости",
        "text": "Связан с созданием WNF root; не обязан вызываться в каждой загрузке.",
        "when": "условно · возможно позже"
      }
    ]
  },
  "site": {
    "nav": {
      "overview": "Обзор",
      "plan": "Большой план",
      "architecture": "Как устроено",
      "timeline": "Хронология",
      "library": "Исследования",
      "glossary": "Словарь"
    },
    "featuredResearchId": "wcos-corelab-v02-explorer-apphangb1-wer-hyperv-audit-2026-11-24",
    "name": "Windows 11X",
    "subtitle": "Исследовательский атлас",
    "latest": "27 ноября 2026 · Офлайн-аудит signed FOS22000: NO-GO для исследованной установки 26100.1742. Последняя runtime-веха 24.11: Desktop, стабильная taskbar, RunAs и Appinfo Running; Explorer AppHangB1 остаётся.",
    "footer": "Windows 11X · рабочий атлас проекта",
    "footerNote": "Факты, гипотезы и планы разделены по уровню доказательств."
  },
  "texts": {
    "overview.0": "ПРОЕКТНЫЙ ОБЗОР · NT 26100",
    "overview.1": "Настоящая Core OS.",
    "overview.2": "Понятный путь к ней.",
    "overview.3": "Мы уже дошли до рабочего стола Windows 11X на NT 26100. Здесь — понятная карта проекта: что работает, какие проверки ещё нужны и как меняется прогресс по плану.",
    "overview.4": "Открыть большой план ",
    "overview.5": "Понять устройство",
    "overview.6": "11",
    "overview.7": "X",
    "overview.8": "KERNEL · 26100",
    "overview.9": "STATE SEPARATION",
    "overview.10": "ГДЕ МЫ СЕЙЧАС",
    "overview.11": "Рабочий стол достигнут. Appinfo работает.",
    "overview.12": "24.11 пользователь подтвердил стабильную панель задач, исчезновение общих лагов и RunAs. Скриншоты CoreLab показали Appinfo Running; для Explorer зафиксирована сигнатура зависания AppHangB1. Ранее WinDbg подтвердил Enabled1-фазы и ранние ульи в отдельных опытах. Следующие границы — устойчивость оболочки, защита MainOS, persistence OSData, доверенная загрузка и обслуживание.",
    "overview.13": "План",
    "overview.14": " / ",
    "overview.15": "отмеченных задач · не готовность ОС",
    "overview.16": "State Separation",
    "overview.17": "LAB Desktop",
    "overview.18": "Enabled1-ветка · фазы и ульи измерены отдельно",
    "overview.19": "Ближайшая цель",
    "overview.20": "Устойчивость",
    "overview.21": "Explorer и проверка границ хранения",
    "overview.22": "DESKTOP · Appinfo Running",
    "overview.23": "24 ноября 2026",
    "overview.24": "Последняя лабораторная веха",
    "overview.25": "Taskbar и RunAs работают; Explorer ещё зависает. ",
    "overview.26": "Это уже пользовательская сессия, а не только успешные callbacks. Более поздние скриншоты CoreLab показывают Appinfo Running и WER AppHangB1 для Explorer. После подготовки SystemTemp повышение прав восстановилось, но несколько изменений были применены вместе: исключительная причинность одного исправления не доказана.",
    "overview.27": "SHA-256 базовой LAB-схемы · ",
    "overview.28": "974 контракта",
    "overview.29": "2 Host · WinDbg",
    "overview.30": "Изменённый PE: исходная Microsoft-подпись недействительна",
    "overview.31": "Последний отчёт: Appinfo и Explorer ",
    "overview.32": "Что подтверждено по уровням",
    "overview.33": "Успех одного уровня не подменяет следующий.",
    "overview.49": "01 ",
    "overview.50": "БЛИЖАЙШАЯ РАЗВИЛКА",
    "overview.51": "ОДИН ОСМЫСЛЕННЫЙ ЭКСПЕРИМЕНТ",
    "overview.52": "От Desktop к устойчивому Core",
    "overview.53": "Рабочий стол и RunAs уже доступны. Ближайшая функциональная задача — ",
    "overview.54": "локализовать зависание Explorer",
    "overview.55": ". CoreLab v0.2 подготовлен для диагностического экспорта, но его запуск в госте ещё не подтверждён. Архитектурные проверки MainOS RO, физического backing ульев и OSData после reboot идут отдельным направлением; Hyper-V clipboard и Enhanced Session тоже учитываются отдельно.",
    "overview.56": "Посмотреть оставшиеся проверки ",
    "overview.57": "следующий шаг",
    "overview.58": "Desktop — достигнутая LAB-веха",
    "overview.59": "Доказательства и технические подробности",
    "overview.60": "Для тех, кто хочет посмотреть точные результаты и ограничения опытов.",
    "overview.61": "Смотреть критерии ",
    "overview.62": "ЭКСПЕРИМЕНТ 11.11",
    "overview.63": "Postboot опыт и настоящий Core",
    "overview.64": "20 / 20",
    "overview.65": "Postboot D: PoC",
    "overview.66": "0 / 7",
    "overview.67": "Критические Core gates",
    "overview.68": "Успех копирования и подключения улья после запуска Windows не показывает раннюю State Separation и защищённую MainOS.",
    "overview.69": "ПРОСТОЙ МАРШРУТ",
    "overview.70": "Как одна проверка ведёт к следующей",
    "overview.78": "API Set → вызовы фаз → ранние ульи → SCM → Desktop → Appinfo. Это путь отдельных опытов. Нужны новый воспроизводимый boot trace, проверка записей в MainOS и OSData, сохранения после reboot и обслуживания.",
    "overview.79": "Исправления и оставшиеся блокеры",
    "overview.80": "Runtime 24 ноября: RunAs и Appinfo работают, Explorer AppHangB1 остаётся. Отдельно учтён офлайн-аудит 27 ноября: прямой перенос подписанной FOS-схемы не проходит зависимости исследованной установки.",
    "overview.81": "Все отчёты ",
    "plan.0": "ЖИВОЙ ПЛАН",
    "plan.1": "Большой маршрут проекта",
    "plan.2": "Отмечайте выполненное и снимайте отметку, если результат нужно пересмотреть. Откройте шаг, чтобы записать вывод ИИ, VM и источник.",
    "plan.3": "Как читать план",
    "plan.4": "Цветные статусы этапов отражают ",
    "plan.5": "срез архива на ",
    "plan.6": ". Галочки и комментарии — общий журнал проекта. Их число показывает выполненные пункты, а не процент готовности Windows 11X.",
    "plan.7": "Мои отметки",
    "plan.8": "Изменения владельца сохраняются на сервере и видны всем посетителям.",
    "architecture.0": "0",
    "architecture.candidateLabel": "Наш кандидат · 26100",
    "architecture.referenceLabel": "Эталон · FOS 22000",
    "architecture.candidateStatus": "NT 26100 · LAB Desktop достигнут · Appinfo Running · MainOS RO / persistence / servicing не доказаны",
    "architecture.referenceStatus": "FACTORY OS 22000 · живой эталон",
    "architecture.1": "ВИЗУАЛЬНАЯ КАРТА",
    "architecture.2": "Как устроена система",
    "architecture.3": "Карта работающего эталона FOS 22000 и лабораторного кандидата NT 26100. Нажмите на узел, чтобы увидеть доказательства и их предел.",
    "architecture.4": "Основная идея Core OS",
    "architecture.5": "Система загружается из защищённого MainOS, а изменяемое состояние хранит отдельно. Это требует согласованной работы загрузчика, API Set, расширений ядра, ульев и томов.",
    "architecture.6": "Почему «ещё один диск» не решает задачу",
    "architecture.7": "Буква D: после запуска Windows не доказывает, что ранние OSBOOT/DEVICES были подключены и что MainOS действительно защищена.",
    "architecture.8": "Цепочка ранней загрузки",
    "architecture.9": "Выберите систему и нажмите на любой узел.",
    "architecture.10": "ВЫБРАННЫЙ УЗЕЛ",
    "architecture.11": "Три роли хранения",
    "architecture.12": "Буквы ниже относятся к конкретной изученной FOS, а не к будущей 26100.",
    "architecture.22": "Три фазы State Separation",
    "architecture.23": "Названия похожи, но время и работа различаются.",
    "timeline.0": "05—27 НОЯБРЯ 2026",
    "timeline.1": "Хронология исследований",
    "timeline.2": "Каждая дата показывает новое наблюдение и его предел. Первые гипотезы уточнены более поздними отчётами.",
    "timeline.3": "Открыть библиотеку ",
    "timeline.4": "Документы по датам",
    "timeline.5": "Это число документов в библиотеке, а не мерило готовности системы.",
    "timeline.6": "Как читать старые отчёты",
    "timeline.7": "24.11: пользователь подтвердил стабильную taskbar и RunAs; более поздний скриншот CoreLab — Appinfo Running и Explorer AppHangB1. Старые CNG 0x5F, SCM OSDATA\\System и Appinfo 203 относятся к пройденным этапам и объясняют путь, а не обязательно текущий отказ. 27.11 добавлен внешний офлайн-аудит signed FOS API Set: NO-GO для конкретного образа 26100.1742 из-за зависимостей; runtime Secure Boot ON не проводился. Этот отрицательный результат не отменяет рабочую модифицированную LAB-конфигурацию.",
    "library.0": "АРХИВ ПЕРВОИСТОЧНИКОВ",
    "library.1": "Исследования по датам",
    "library.2": "Первоисточники API Set, WinDbg, CNG/SCM, State Separation, Appinfo/SystemTemp и Explorer AppHangB1. Даты исследований отделены от времени сохранения; внутри дня используется доступное точное время.",
    "library.3": "Порядок доверия:",
    "library.4": " Последний статический отчёт 27.11: signed FOS API Set → NO-GO для конкретного образа 26100.1742, без реального boot-теста Secure Boot ON. Последние функциональные результаты — T3-K/T3-L postboot и CoreLab 24.11. Для фаз/SCM — T1-I/T1-K, FOS7 — T1-R v1.9. Не смешивайте внешнее офлайн-исследование, скриншот и непрерывный runtime trace.",
    "library.5": "Все даты",
    "library.6": "Все темы",
    "library.7": "Все источники",
    "library.8": "Показать ещё ",
    "glossary.0": "БЕЗ СЛОЖНЫХ СЛОВ",
    "glossary.1": "Словарь проекта",
    "glossary.2": "Термины с объяснением их роли в проекте: от API Set и ранних ульев до Core gates, Appinfo, журналов и восстановления. Поиск работает по названию и описанию.",
    "glossary.3": "Частые неверные выводы",
    "glossary.4": "Эти исправления появились после более сильных исследований.",
    "common.0": "Название шага",
    "common.1": "Как понять, что сделано",
    "common.2": "Добавить",
    "dashboard.status.complete": "План этапа выполнен",
    "dashboard.status.partial": "Готово частично",
    "dashboard.status.waiting": "Проверки впереди",
    "dashboard.readinessTitle": "Готовность проекта по текущему плану",
    "dashboard.readinessAria": "Готовность проекта по плану: {percent} процентов, выполнено {done} из {total} задач",
    "dashboard.taskSummary": "Выполнено {done} из {total} задач. Осталось {remaining}.",
    "dashboard.snapshot": "Срез · {date}",
    "dashboard.eyebrow": "ПРОГРЕСС WINDOWS 11X",
    "dashboard.byPlan": "по плану",
    "dashboard.doneLegend": "Выполнено",
    "dashboard.remainingLegend": "Впереди",
    "dashboard.method": "Как считается процент?",
    "dashboard.doneStat": "выполнено задач",
    "dashboard.remainingStat": "задач впереди",
    "dashboard.directionsStat": "направлений",
    "dashboard.researchStat": "всего исследований",
    "dashboard.achievedEyebrow": "УЖЕ ПОЛУЧИЛОСЬ",
    "dashboard.labBadge": "Лабораторная конфигурация",
    "dashboard.nextEyebrow": "ЧТО ПРИБЛИЗИТ К ВЫПУСКУ",
    "dashboard.openTasks": "Открыть задачи",
    "dashboard.mapEyebrow": "КАРТА ПРОЕКТА",
    "dashboard.mapTitle": "Из чего складывается Windows 11X",
    "dashboard.mapIntro": "У каждого направления — свой результат. Откройте этап, чтобы посмотреть задачи и доказательства.",
    "dashboard.filterAll": "Все",
    "dashboard.filterComplete": "План выполнен",
    "dashboard.filterPartial": "Частично",
    "dashboard.achievedLabel": "Что уже есть",
    "dashboard.remainingLabel": "Что дальше",
    "dashboard.openDirection": "Открыть этап",
    "dashboard.stateSepEvidence": "Подробные доказательства State Separation",
    "dashboard.emptyDirections": "В этой группе пока нет направлений.",
    "dashboard.directionCaption": "Проценты на карточках считаются по задачам этапа. Даже если рабочий стол уже достигнут, задачи повторяемости и проверки всей конфигурации могут оставаться открытыми.",
    "dashboard.emptyRadar": "Добавьте этапы в план, чтобы увидеть диаграмму.",
    "dashboard.radarTitle": "Выполнение задач по направлениям",
    "dashboard.radarDesc": "Чем ближе к внешней границе, тем больше задач отмечено.",
    "dashboard.emptyActivity": "Нет датированных исследований для графика.",
    "dashboard.activityCount": "исследований за показанные 14 дней",
    "dashboard.activityTitle": "Исследования по дням",
    "dashboard.activityDesc": "Количество документов не является процентом готовности.",
    "dashboard.showActivityData": "Показать числа по дням",
    "dashboard.chartsEyebrow": "ПРОЕКТ В ЦИФРАХ",
    "dashboard.chartsTitle": "Прогресс с разных сторон",
    "dashboard.chartsIntro": "Диаграмма показывает баланс задач, а линия — активность исследований.",
    "dashboard.radarHeading": "Какие направления продвинулись дальше",
    "dashboard.radarIntro": "Внешняя граница — все задачи этапа выполнены.",
    "dashboard.radarCaption": "Те же проценты, что на карточках выше. Новые задачи и снятые отметки автоматически меняют диаграмму.",
    "dashboard.activityHeading": "Как идёт исследование",
    "dashboard.activityIntro": "Количество документов по датам исследований.",
    "dashboard.activityCaption": "Это активность работы, а не скорость приближения к выпуску. День без нового документа не означает отсутствие работы.",
    "progress.evidence.confirmed": "Измерено",
    "progress.evidence.reported": "Наблюдал пользователь",
    "progress.evidence.partial": "Частично",
    "progress.evidence.unverified": "Не проверено",
    "dashboard.technicalTitle": "Технический разбор и доказательства",
    "dashboard.technicalIntro": "Точные результаты опытов, источники и ограничения для исследователей",
    "progress.copy01": "ПУТЬ К РЕАЛИЗАЦИИ",
    "progress.copy02": "Рабочий стол уже достигнут",
    "progress.copy03": "Лабораторная загрузка — реальная веха. Следом — устойчивость, защита состояния и обслуживание.",
    "progress.copy04": "План по направлениям",
    "progress.copy05": "Отмеченные задачи / всего в этапе",
    "progress.copy06": "Считается из живого плана. Размер и сложность задач различаются: это не процент готовности ОС и не Core gates.",
    "progress.copy07": "ОТДЕЛЬНОЕ НАПРАВЛЕНИЕ",
    "progress.copy08": "КАК ЧИТАТЬ СТАРЫЙ СЧЁТЧИК",
    "progress.copy09": "Core gates — критерии приёмки Core OS",
    "progress.copy10": "Карта доказательств появится после загрузки актуальных данных с сервера.",
    "progress.copy11": "Исследования",
    "progress.copy12": "NT 26100 · ОТ ЛАБОРАТОРИИ К CORE OS",
    "progress.copy13": "Отделяем достигнутый рабочий стол от проверок, которые ещё нужны настоящей Core OS.",
    "progress.copy14": "Путь, который уже пройден",
    "progress.copy15": "Что отделяет LAB от устойчивой Core OS",
    "progress.copy16": "Условие приёмки",
    "progress.copy17": "БЛИЖАЙШИЕ ПРОВЕРКИ",
    "progress.source": "Источник"
  },
  "overviewBlocks": {
    "proofSteps": [
      {
        "title": "Структура и композиция API Set",
        "text": "Офлайн-проверки LAB-схемы и живые Host-записи подтверждены. У T1-B и LAB-1742 разные форматы и результаты — не смешиваем.",
        "complete": true
      },
      {
        "title": "Загрузка с отладочным допуском",
        "text": "Winload допустил изменённый PE при boot debugger. Это LAB-успех, а не штатное доверие CI.",
        "complete": true
      },
      {
        "title": "Исполнение фаз и ранние ульи",
        "text": "Phase0/1/2 с Enabled1 и самостоятельные OSBOOT/DEVICES/OSDATA подтверждены в отдельных опытах T1-F/H/I.",
        "complete": true
      },
      {
        "title": "LAB Desktop и работающий Appinfo",
        "text": "Desktop, стабильная taskbar и RunAs — пользовательские результаты; Appinfo Running — скриншот CoreLab. Explorer ещё зависает.",
        "complete": true
      },
      {
        "title": "Устойчивая и обслуживаемая Core OS",
        "text": "Нужны полные проверки MainOS RO, persistence, безопасных redirects, штатной CI и servicing.",
        "complete": false
      }
    ],
    "corrections": [
      {
        "title": "Desktop — уже достигнутая веха",
        "text": "Это реальный прогресс LAB-конфигурации, который старый счётчик 0/7 не отражал. Полная архитектурная приёмка остаётся отдельной задачей."
      },
      {
        "title": "Appinfo 203 — исторический барьер",
        "text": "После подготовки SystemTemp пользователь подтвердил RunAs, поздний скриншот — Appinfo Running. Исключительное влияние одной переменной не изолировано."
      },
      {
        "title": "Explorer: зависание, не доказанный crash",
        "text": "WER AppHangB1 относится к зависанию explorer.exe. Повторяющиеся записи WER не равны числу независимых зависаний; причина ещё не локализована."
      },
      {
        "title": "FOS7 7/7 — проверка конфигурации",
        "text": "Stage/Verify подтверждает подготовленные правила; runtime-работа каждого redirect, MainOS RO и persistence требуют собственных тестов."
      }
    ],
    "flow": [
      {
        "title": "API Set",
        "current": false
      },
      {
        "title": "Фазы и ульи",
        "current": false
      },
      {
        "title": "SCM",
        "current": false
      },
      {
        "title": "Desktop / Appinfo",
        "current": false
      },
      {
        "title": "Устойчивость / Core",
        "current": true
      }
    ],
    "progress": {
      "asOf": "2026-11-27",
      "reviewedAt": "2026-11-27",
      "summary": "Исследование дошло до работающего лабораторного Desktop на NT 26100. Следующая цель — воспроизводимая и устойчивая Core-конфигурация. Срок до неё пока нельзя оценить: защита MainOS, persistence, доверенная загрузка и обслуживание ещё требуют собственных тестов.",
      "desktop": "В лабораторной конфигурации NT 26100 с оригинальным FOS 22000 statesepext достигнут рабочий стол. По результатам 24 ноября панель задач стабильна и RunAs работает; более поздний скриншот CoreLab показывает Appinfo Running. Ранние фазы и ульи подтверждены отдельными опытами WinDbg.",
      "limit": "Explorer зависает при открытии папок (WER AppHangB1); это не доказанный crash. Desktop не означает, что MainOS уже защищена от записи или всё состояние сохраняется на OSData после перезагрузки.",
      "auditNote": "0 / 7 — сохранённый результат postboot-аудита от 11.11.2026, до поздних успехов Enabled1. Он не обновлялся по ноябрьским опытам и не является текущей оценкой проекта. Исходный JSON с точными семью проверками отсутствует в текущем наборе; новый формальный аудит не выполнен. Этапы G0–G7 и галочки задач — другой показатель.",
      "criteriaNote": "Ниже — новая карта критериев для планирования проверок, а не восстановленные семь пунктов старого аудитора. «Частично» означает наличие отдельных доказательств; суммарный балл готовности не вычисляется.",
      "nextTitle": "Локализовать Explorer и проверить границы состояния",
      "nextText": "Для Explorer подготовлен CoreLab v0.2 с диагностикой WER и журналов; проверена структура ISO, но запуск v0.2 в гостевой Windows ещё не подтверждён. Затем нужны отдельные воспроизводимые проверки MainOS RO, backing ульев и OSData после reboot. Hyper-V clipboard и Enhanced Session учитывать отдельно от Explorer и ранней State Separation.",
      "nextSourceIds": [
        "wcos-corelab-v02-explorer-apphangb1-wer-hyperv-audit-2026-11-24",
        "wcos-t3k-postboot-appinfo-runas-explorer-hyperv-2026-11-24"
      ],
      "stages": [
        {
          "title": "Механизм разобран",
          "text": "API Set, ранние ульи, вызовы фаз и условия загрузки.",
          "reached": true,
          "current": false
        },
        {
          "title": "LAB Desktop",
          "text": "Enabled1-ветка дошла до оболочки. Appinfo и RunAs ожили; Explorer ещё нестабилен.",
          "reached": true,
          "current": true
        },
        {
          "title": "Устойчивая Core OS",
          "text": "Повторяемый boot, защищённая MainOS, постоянный OSData и доверенная конфигурация.",
          "reached": false,
          "current": false
        },
        {
          "title": "Готовая система",
          "text": "Обслуживание, восстановление, оболочка и изолированный запуск Win32 через VAIL.",
          "reached": false,
          "current": false
        }
      ],
      "milestones": [
        {
          "date": "2026-11-15",
          "title": "Host FOS 22000 исполняется на NT 26100",
          "text": "T1-D: оригинальный statesepext загружен, три фазы вернули EAX=0 при Enabled=0. Это проверка привязки и исполнения, а не активной State Separation.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-t1d-nt26100-fos22000-statesepext-runtime-2026-11-15"
          ]
        },
        {
          "date": "2026-11-17",
          "title": "Enabled1: Phase0 / 1 / 2 и CNG",
          "text": "T1-F/H отдельно подтвердили Phase0 EAX=0; T1-I — Phase1 и Phase2 EAX=0. CngRng→OSBOOT\\RNG устранила конкретный CNG 0x5F. Измерения относятся к разным загрузкам.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-t1i-2026-11-17-next-chat-handoff",
            "wcos-cng-0x5f-cngrng-redirectionmap-fix-nt26100-2026-11-17"
          ]
        },
        {
          "date": "2026-11-17",
          "title": "Реальные OSBOOT, DEVICES и OSDATA",
          "text": "WinDbg показал самостоятельные kernel hives и OSDataRoot→D: Disk1/Partition2. Полный физический backing каждого улья и persistence этим ещё не подтверждены.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-t1i-2026-11-17-next-chat-handoff"
          ]
        },
        {
          "date": "2026-11-18",
          "title": "SCM проходит конкретный барьер OSDATA",
          "text": "T1-K: создание OSDATA\\System\\Services и следующая проверка корня SCM вернули 0 после подготовки родительского ключа. Это закрывает конкретный отказ, а не все сервисные сценарии.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-2026-11-18-next-chat-handoff-t1k-scm-success"
          ]
        },
        {
          "date": "2026-11-19",
          "title": "Достигнут рабочий стол",
          "text": "T1-L: пользователь сообщил о Desktop в последовательности экспериментов Enabled1. В самой desktop-сессии флаг независимо не перечитывали; Explorer и Settings тогда были нестабильны.",
          "evidenceState": "reported",
          "sourceIds": [
            "wcos-t1l-nt26100-enabled-desktop-explorer-instability-2026-11-19"
          ]
        },
        {
          "date": "2026-11-19",
          "title": "FOS7: семь правил подготовлены",
          "text": "T1-R v1.9 Stage/Verify: 7/7 правил, 17 REG_SZ. Это успешная проверка конфигурации, а не доказательство фактического срабатывания каждого перенаправления.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-t1w-t1r-v19-2026-11-19-backup-restore-seven"
          ]
        },
        {
          "date": "2026-11-21",
          "title": "SystemTemp и ограничения ACL",
          "text": "T3-K подготовила Environment для Appinfo. T3-L защитила сам SystemTemp для SYSTEM и Administrators; родительские D:\\ и D:\\SystemData сохранили Authenticated Users Modify, поэтому защита всей цепочки пути не завершена.",
          "evidenceState": "partial",
          "sourceIds": [
            "wcos-t3l-hardening-runtime-pass-before-first-enabled1-reboot-2026-11-21"
          ]
        },
        {
          "date": "2026-11-24",
          "title": "Desktop стал удобнее: taskbar и RunAs",
          "text": "После загрузки пользователь подтвердил стабильную панель задач, исчезновение общих лагов и работающий запуск от администратора. Эти функциональные результаты не заменяют аудит storage и CI.",
          "evidenceState": "reported",
          "sourceIds": [
            "wcos-t3k-postboot-appinfo-runas-explorer-hyperv-2026-11-24"
          ]
        },
        {
          "date": "2026-11-24",
          "title": "Appinfo Running; Explorer AppHangB1",
          "text": "Скриншоты CoreLab v0.1 показывают Running для Appinfo и WER 1001 AppHangB1 для explorer.exe. 19 совпавших событий не означают 19 отдельных зависаний. CoreLab v0.2 пока прошёл только офлайн-проверку.",
          "evidenceState": "confirmed",
          "sourceIds": [
            "wcos-corelab-v02-explorer-apphangb1-wer-hyperv-audit-2026-11-24"
          ]
        }
      ],
      "acceptance": [
        {
          "title": "Повторяемая загрузка и рабочая оболочка",
          "evidenceState": "partial",
          "detail": "Desktop достигнут; Appinfo Running и RunAs работают. Explorer всё ещё зависает, нет единого воспроизводимого boot trace на зафиксированной конфигурации.",
          "criterion": "Связать VM, версии, настройки, запуск и результат в одном журнале; повторить после восстановления.",
          "taskIds": [
            "g5-boot",
            "g5-repeat"
          ],
          "sourceIds": [
            "wcos-t3k-postboot-appinfo-runas-explorer-hyperv-2026-11-24",
            "wcos-corelab-v02-explorer-apphangb1-wer-hyperv-audit-2026-11-24"
          ]
        },
        {
          "title": "Ранние ульи и физическое хранение",
          "evidenceState": "partial",
          "detail": "OSBOOT/DEVICES/OSDATA и OSDataRoot измерены в ядре. Имена в hivelist сами по себе не доказывают физический маршрут всех целевых SAM/SECURITY/.DEFAULT.",
          "criterion": "Сопоставить каждый целевой улей с файлом, устройством и томом в одной текущей загрузке.",
          "taskIds": [
            "g3-store"
          ],
          "sourceIds": [
            "wcos-t1i-2026-11-17-next-chat-handoff"
          ]
        },
        {
          "title": "API Set, совместимый Host и доверие",
          "evidenceState": "partial",
          "detail": "LAB-схема и оригинальный Host 22000 исполняются на NT 26100 с отладочным допуском. Офлайн-отчёт 27.11 даёт NO-GO прямой замене на подписанную схему FOS 22000 в исследованной установке 26100.1742: отсутствуют нужные Accel/RunLevels и legacy DLL зависимости. Для иной подписанной композиции вывод INCONCLUSIVE. Это анализ внешнего ИИ, независимо здесь не воспроизведён; реальной загрузки Secure Boot ON нет.",
          "criterion": "Подтвердить совместимость, подписи и нормальную CI-загрузку согласованного набора без отладочного допуска.",
          "taskIds": [
            "g2-host",
            "g4-iat"
          ],
          "sourceIds": [
            "wcos-t1d-nt26100-fos22000-statesepext-runtime-2026-11-15",
            "wcos-complete-next-chat-handoff-iso-2026-11-23",
            "wcos-fos-signed-apiset-boot-feasibility-full-2026-11-27"
          ]
        },
        {
          "title": "Защищённая MainOS",
          "evidenceState": "unverified",
          "detail": "Достигнутый Desktop и отдельный D: не доказывают read-only границу MainOS в кандидате 26100. Результаты XRo эталонной FOS нельзя переносить на него.",
          "criterion": "Показать разрешённую запись изменяемого состояния и отклонение запрещённой записи в MainOS; зафиксировать режим защиты.",
          "taskIds": [
            "g6-mainos"
          ],
          "sourceIds": []
        },
        {
          "title": "Сохранение OSData после reboot",
          "evidenceState": "unverified",
          "detail": "Есть ранние подключения и подготовленная структура. Полный цикл сохранения файлов и реестра через перезагрузку в целевой конфигурации не закрыт.",
          "criterion": "Создать различимые тестовые данные в разрешённых областях и подтвердить их физическое расположение и сохранность после reboot.",
          "taskIds": [
            "g3-persist",
            "g6-osdata"
          ],
          "sourceIds": [
            "wcos-t1i-2026-11-17-next-chat-handoff"
          ]
        },
        {
          "title": "Перенаправления и безопасные права",
          "evidenceState": "partial",
          "detail": "FOS7 Stage/Verify 7/7 и конкретные REG_LINK измерены. Проверка каждой операции и защита родительской цепочки SystemTemp остаются открытыми.",
          "criterion": "Проверить реальные файловые и registry redirects, операции создания/удаления и права по всей цепочке каталогов.",
          "taskIds": [
            "g4-cm",
            "g6-redirect"
          ],
          "sourceIds": [
            "wcos-t1w-t1r-v19-2026-11-19-backup-restore-seven",
            "wcos-t3l-hardening-runtime-pass-before-first-enabled1-reboot-2026-11-21"
          ]
        },
        {
          "title": "Обновление, восстановление и целостность",
          "evidenceState": "unverified",
          "detail": "Подготовленные ISO и отдельные процедуры возврата полезны, но не доказывают полный servicing/reset/rollback настоящей Core-конфигурации.",
          "criterion": "Пройти документированный цикл обновления и восстановления с сохранением нужного состояния и проверкой целостности.",
          "taskIds": [
            "g6-servicing",
            "g6-integrity"
          ],
          "sourceIds": [
            "wcos-complete-next-chat-handoff-iso-2026-11-23"
          ]
        }
      ]
    },
    "dashboard": {
      "title": "Насколько близко к реализации",
      "readinessNote": "Процент = выполненные задачи / все задачи × 100, с округлением. Каждая задача имеет одинаковый вес. Это готовность по текущему плану: сложность задач различается, а новые задачи могут изменить процент. Число не означает долю оставшегося времени до выпуска.",
      "currentTitle": "Рабочий стол уже работает",
      "currentText": "В лабораторной Windows 11X доступны рабочий стол, стабильная панель задач и запуск от администратора. Это важный работающий результат.",
      "nextTitle": "Следующий шаг — устойчивость",
      "nextText": "Проводник зависает при открытии папок. Затем нужно подтвердить защиту системных файлов, сохранение данных после перезапуска и обновление системы.",
      "directions": [
        {
          "gateId": "G0",
          "label": "Подготовка экспериментов",
          "description": "Версии, резервные точки и журналы, чтобы результаты можно было проверить.",
          "achieved": "Исходные файлы, версии и точки возврата записаны в плане.",
          "remaining": "Перед новым опытом сверять текущую машину и возможность возврата.",
          "shortLabel": "Подготовка"
        },
        {
          "gateId": "G1",
          "label": "Работающий эталон",
          "description": "Разбираемся, как устроена Factory OS — система, с которой сравниваем наш результат.",
          "achieved": "Изучены её загрузка, разделы и основные правила хранения данных.",
          "remaining": "Довести до конца условия подключения ранних разделов реестра.",
          "shortLabel": "Эталон"
        },
        {
          "gateId": "G2",
          "label": "Механизм загрузки",
          "description": "Помогаем ядру найти нужные системные компоненты через API Set.",
          "achieved": "Лабораторная схема выбирается, нужные обработчики находятся.",
          "remaining": "Подтвердить совместимость и доверенную загрузку без отладочного допуска.",
          "shortLabel": "Загрузка"
        },
        {
          "gateId": "G3",
          "label": "Отдельное хранение данных",
          "description": "У системы и изменяемых настроек должны быть свои места хранения.",
          "achieved": "Ранние разделы реестра OSBOOT, DEVICES и OSDATA реально открываются.",
          "remaining": "Проследить каждый файл до диска и проверить сохранение после перезапуска.",
          "shortLabel": "Хранение"
        },
        {
          "gateId": "G4",
          "label": "State Separation",
          "description": "Механизм отделения системных файлов от изменяемых данных.",
          "achieved": "Ранние фазы исполняются; конкретные ошибки CNG и реестра пройдены.",
          "remaining": "Проверить весь набор операций и совместимость компонентов.",
          "shortLabel": "State Sep."
        },
        {
          "gateId": "G5",
          "label": "Загрузка до рабочего стола",
          "description": "Переход от работающего ядра к системе, которой уже можно пользоваться.",
          "achieved": "Рабочий стол достигнут. Панель задач стабильна, запуск от администратора работает.",
          "remaining": "Устранить зависание Проводника и повторить контролируемую загрузку.",
          "shortLabel": "Desktop"
        },
        {
          "gateId": "G6",
          "label": "Надёжность Core OS",
          "description": "Проверяем защиту системы, сохранность настроек и восстановление.",
          "achieved": "Сформулированы условия приёмки; полноценная проверка ещё впереди.",
          "remaining": "Доказать защиту MainOS, сохранение OSData и безопасное обновление.",
          "shortLabel": "Core OS"
        },
        {
          "gateId": "G7",
          "label": "Оболочка и первый запуск",
          "description": "Интерфейс, настройка пользователя и модель приложений основной системы.",
          "achieved": "Есть исследования Windows 10X; задачи этого направления пока не отмечены.",
          "remaining": "Проверить AppModel, элементы оболочки и настройку пользователя.",
          "shortLabel": "Оболочка"
        },
        {
          "gateId": "G8",
          "label": "Win32 → VAIL",
          "shortLabel": "VAIL",
          "description": "Убрать обычный Win32-запуск из host-системы и вынести программы в изолированную среду.",
          "achieved": "Направление включено в целевую модель проекта. Рабочий VAIL на NT 26100 пока не подтверждён.",
          "remaining": "Проверить состав host, запустить программу в VAIL и подтвердить интеграцию окон и изоляцию данных."
        }
      ],
      "appModel": {
        "title": "Win32 вне основной системы — переход на VAIL",
        "hostTitle": "Основная WCOS-система",
        "hostText": "Цель — убрать обычный запуск пользовательских Win32-приложений из основной ОС. Состав системы меняется после проверки её зависимостей.",
        "containerTitle": "Win32 в изолированном VAIL",
        "containerText": "Программы выполняются в отдельной виртуализированной среде, а их окна интегрируются в интерфейс основной системы.",
        "status": "Целевая модель · ещё не реализована",
        "note": "Текущий LAB Desktop использует обычный Win32. Рабочий VAIL на нашей NT 26100 пока не подтверждён.",
        "sourceLabel": "VAIL в документации Microsoft",
        "sourceUrl": "https://learn.microsoft.com/en-us/windows-hardware/drivers/display/gpu-paravirtualization#virtual-application-integrated-locally-vail-container"
      }
    }
  },
  "myths": [
    {
      "before": "0/7 значит, что мы не продвинулись",
      "after": "Это исторический аудит от 11 ноября",
      "text": "Позднее достигнут LAB Desktop, измерены фазы и ранние ульи, восстановлены RunAs и Appinfo. Старый scalar не пересчитывался; новый аудит требует исходного протокола и свежих измерений."
    },
    {
      "before": "Desktop означает готовую State Separation",
      "after": "Desktop — важная функциональная веха",
      "text": "Рабочая оболочка не доказывает защиту MainOS, сохранность OSData после reboot, штатную CI и обслуживание. Эти критерии вынесены отдельно."
    },
    {
      "before": "FOS7 7/7 значит, что все redirects уже работают",
      "after": "Stage/Verify проверяет подготовленные правила",
      "text": "Подтверждение конфигурации не заменяет runtime-тест каждого правила и проверку фактического backing."
    },
    {
      "before": "Appinfo по-прежнему обязательно падает с 203",
      "after": "24.11 зафиксирована Appinfo Running",
      "text": "Пользователь также сообщил о рабочем RunAs. Ошибка 203 объясняет прежний этап. Полная причинность SystemTemp не изолирована одиночным A/B."
    },
    {
      "before": "19 событий WER — 19 crash Explorer",
      "after": "Зафиксирована сигнатура зависания AppHangB1",
      "text": "Повторяющиеся события с одним Report Id не являются независимыми зависаниями и не доказывают faulting module."
    },
    {
      "before": "Подпись исходного файла сохраняется после правки",
      "after": "Изменённый PE требует нового подтверждения доверия",
      "text": "Исходная Microsoft-подпись LAB-схемы недействительна после изменения. Отладочный допуск не равен штатной CI или Secure Boot PASS."
    },
    {
      "before": "Можно целиком скопировать FOS O: на наш D:",
      "after": "Нужна реконструкция с учётом версии и назначения",
      "text": "Выгрузка FOS частична и относится к другой системе. Перенос целиком не доказан как совместимый и может повредить рабочую конфигурацию."
    }
  ]
};
