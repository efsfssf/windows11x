/* Shared field limits for the editor, API and MCP. */
window.WCOS_CONTENT_SCHEMA = {
  "version": 2,
  "units": "Unicode code points",
  "editableSections": [
    "texts",
    "overviewBlocks",
    "gates",
    "terms",
    "architecture",
    "solutions"
  ],
  "writeTool": "edit_site",
  "readTool": "get_site_section",
  "rules": [
    {
      "path": "/content/texts/dashboard.status.complete",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.status.partial",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.status.waiting",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.readinessTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.readinessAria",
      "maxChars": 180
    },
    {
      "path": "/content/texts/dashboard.taskSummary",
      "maxChars": 160
    },
    {
      "path": "/content/texts/dashboard.snapshot",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.eyebrow",
      "maxChars": 60,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.byPlan",
      "maxChars": 32,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.doneLegend",
      "maxChars": 32,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.remainingLegend",
      "maxChars": 32,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.method",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.doneStat",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.remainingStat",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.directionsStat",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.researchStat",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.achievedEyebrow",
      "maxChars": 60,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.labBadge",
      "maxChars": 60,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.nextEyebrow",
      "maxChars": 70,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.openTasks",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.mapEyebrow",
      "maxChars": 60,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.mapTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.mapIntro",
      "maxChars": 250
    },
    {
      "path": "/content/texts/dashboard.filterAll",
      "maxChars": 32,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.filterComplete",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.filterPartial",
      "maxChars": 32,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.achievedLabel",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.remainingLabel",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.openDirection",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.stateSepEvidence",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.emptyDirections",
      "maxChars": 140,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.directionCaption",
      "maxChars": 400
    },
    {
      "path": "/content/texts/dashboard.emptyRadar",
      "maxChars": 140,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.radarTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.radarDesc",
      "maxChars": 180
    },
    {
      "path": "/content/texts/dashboard.emptyActivity",
      "maxChars": 140,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.activityCount",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.activityTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.activityDesc",
      "maxChars": 180
    },
    {
      "path": "/content/texts/dashboard.showActivityData",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.chartsEyebrow",
      "maxChars": 60,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.chartsTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.chartsIntro",
      "maxChars": 220
    },
    {
      "path": "/content/texts/dashboard.radarHeading",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.radarIntro",
      "maxChars": 180
    },
    {
      "path": "/content/texts/dashboard.radarCaption",
      "maxChars": 280
    },
    {
      "path": "/content/texts/dashboard.activityHeading",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.activityIntro",
      "maxChars": 180
    },
    {
      "path": "/content/texts/dashboard.activityCaption",
      "maxChars": 320
    },
    {
      "path": "/content/overviewBlocks/dashboard/title",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/readinessNote",
      "maxChars": 800
    },
    {
      "path": "/content/overviewBlocks/dashboard/currentTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/nextTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/currentText",
      "maxChars": 400
    },
    {
      "path": "/content/overviewBlocks/dashboard/nextText",
      "maxChars": 500
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions",
      "maxItems": 32
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/gateId",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/label",
      "maxChars": 72,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/shortLabel",
      "maxChars": 12,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/description",
      "maxChars": 240
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/achieved",
      "maxChars": 360
    },
    {
      "path": "/content/overviewBlocks/dashboard/directions/*/remaining",
      "maxChars": 360
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/title",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/hostTitle",
      "maxChars": 72,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/containerTitle",
      "maxChars": 72,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/hostText",
      "maxChars": 400
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/containerText",
      "maxChars": 400
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/status",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/note",
      "maxChars": 500
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/sourceLabel",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/dashboard/appModel/sourceUrl",
      "maxChars": 1000,
      "singleLine": true
    },
    {
      "path": "/content/gates/*/title",
      "maxChars": 120,
      "singleLine": true
    },
    {
      "path": "/content/gates/*/subtitle",
      "maxChars": 240
    },
    {
      "path": "/content/gates/*/statusText",
      "maxChars": 80,
      "singleLine": true
    },
    {
      "path": "/content/gates",
      "maxItems": 32
    },
    {
      "path": "/content/overviewBlocks/progress/summary",
      "maxChars": 1400
    },
    {
      "path": "/content/overviewBlocks/progress/desktop",
      "maxChars": 1400
    },
    {
      "path": "/content/overviewBlocks/progress/limit",
      "maxChars": 1000
    },
    {
      "path": "/content/overviewBlocks/progress/auditNote",
      "maxChars": 1400
    },
    {
      "path": "/content/overviewBlocks/progress/criteriaNote",
      "maxChars": 1000
    },
    {
      "path": "/content/overviewBlocks/progress/nextTitle",
      "maxChars": 120,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/progress/nextText",
      "maxChars": 1400
    },
    {
      "path": "/content/overviewBlocks/progress/stages",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/title",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/text",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/detail",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/criterion",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/sourceIds",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/stages/*/taskIds",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/milestones",
      "maxItems": 60
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/title",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/text",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/detail",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/criterion",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/sourceIds",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/milestones/*/taskIds",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance",
      "maxItems": 24
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/title",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/text",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/detail",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/criterion",
      "maxChars": 1800
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/sourceIds",
      "maxItems": 12
    },
    {
      "path": "/content/overviewBlocks/progress/acceptance/*/taskIds",
      "maxItems": 12
    },
    {
      "path": "/content/texts/progress.evidence.confirmed",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.evidence.reported",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.evidence.partial",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.evidence.unverified",
      "maxChars": 48,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.technicalTitle",
      "maxChars": 100,
      "singleLine": true
    },
    {
      "path": "/content/texts/dashboard.technicalIntro",
      "maxChars": 220
    },
    {
      "path": "/content/texts/progress.copy01",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy02",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy03",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy04",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy05",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy06",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy07",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy08",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy09",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy10",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy11",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy12",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy13",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy14",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy15",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy16",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.copy17",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/texts/progress.source",
      "maxChars": 40,
      "singleLine": true
    },
    {
      "path": "/content/solutions",
      "maxItems": 100
    },
    {
      "path": "/content/solutions/*/title",
      "maxChars": 160,
      "singleLine": true
    },
    {
      "path": "/content/solutions/*/environment",
      "maxChars": 240,
      "singleLine": true
    },
    {
      "path": "/content/solutions/*/symptoms",
      "maxChars": 2000
    },
    {
      "path": "/content/solutions/*/solution",
      "maxChars": 12000
    },
    {
      "path": "/content/solutions/*/verification",
      "maxChars": 3000
    },
    {
      "path": "/content/solutions/*/limitations",
      "maxChars": 3000
    },
    {
      "path": "/content/solutions/*/date",
      "maxChars": 10,
      "singleLine": true
    },
    {
      "path": "/content/solutions/*/commands",
      "maxItems": 8
    },
    {
      "path": "/content/solutions/*/commands/*/code",
      "maxChars": 4000
    },
    {
      "path": "/content/solutions/*/commands/*/note",
      "maxChars": 1000
    },
    {
      "path": "/content/solutions/*/sourceIds",
      "maxItems": 12
    }
  ],
  "derivedFields": {
    "projectPercent": "round(completed tasks / all tasks * 100)",
    "directionPercent": "same formula within the stage",
    "researchActivity": "document counts by research date"
  },
  "notes": [
    "Редактировать обычный текст; HTML не выполняется.",
    "Проверка лимитов выполняется сервером до записи для всех клиентов.",
    "Проценты и счётчики вычисляются по данным; отдельного ручного значения нет.",
    "Для записи нужны свежая revision и обязательная копия на 7 дней."
  ]
};
