import { useState } from 'react';
import {
  Calendar, ConfigProvider, DatePicker, type DateRange, DateRangePicker, type DateRangePreset,
  FormField, TimePicker, enUS,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

function CalendarBasic() {
  const [date, setDate] = useState<string>('2026-12-23');
  return <div className="doc-example-stack">
    <Calendar value={date} onValueChange={setDate} label="发布日历" />
    <p className="doc-example-note">已选日期：{date}</p>
  </div>;
}

function CalendarDisabled() {
  const [date, setDate] = useState<string>('2026-12-16');
  return <Calendar
    value={date}
    onValueChange={setDate}
    minDate="2026-12-10"
    maxDate="2026-12-28"
    disabledDate={iso => {
      const day = new Date(`${iso}T00:00:00`).getDay();
      return day === 0 || day === 6;
    }}
    label="工作日历"
  />;
}

function CalendarLocale() {
  const [date, setDate] = useState<string>('2026-12-23');
  return <ConfigProvider locale={enUS}>
    <Calendar value={date} onValueChange={setDate} weekStartsOn={0} label="English calendar" />
  </ConfigProvider>;
}

function DatePickerBasic() {
  const [date, setDate] = useState<string | null>('2026-12-23');
  return <div className="doc-example-stack">
    <FormField label="计划发布日">
      <DatePicker value={date} onValueChange={setDate} />
    </FormField>
    <p className="doc-example-note">已选值：{date ?? '未选择'}</p>
  </div>;
}

function DatePickerFormatted() {
  const [date, setDate] = useState<string | null>('2026-12-23');
  return <FormField label="本地化长日期与范围限制">
    <DatePicker
      value={date}
      onValueChange={setDate}
      minDate="2026-12-01"
      maxDate="2026-12-31"
      formatDate={(iso, code) => new Intl.DateTimeFormat(code, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(`${iso}T00:00:00`))}
    />
  </FormField>;
}

function DatePickerStates() {
  return <div className="doc-example-stack">
    <FormField label="填充表面">
      <DatePicker surface="filled" defaultValue="2026-12-25" />
    </FormField>
    <FormField label="禁用状态">
      <DatePicker disabled defaultValue="2026-12-23" />
    </FormField>
  </div>;
}

function DatePickerManualInput() {
  const [date, setDate] = useState<string | null>('2026-12-23');
  return <div className="doc-example-stack">
    <FormField label="支持手输解析（限定 2026-12）" hint="可输入 2026-12-31、2026/12/15 或 20261220，按 Enter 或失焦校验；非法或越界值自动回退。">
      <DatePicker allowInput value={date} onValueChange={setDate} minDate="2026-12-01" maxDate="2026-12-31" />
    </FormField>
    <FormField label="只读状态">
      <DatePicker allowInput readOnly value={date} />
    </FormField>
    <p className="doc-example-note">当前日期：{date ?? '未选择'}</p>
  </div>;
}

const rangePresets: readonly DateRangePreset[] = [
  { label: '近 7 天', value: ['2026-12-17', '2026-12-23'] },
  { label: '本月下旬', value: ['2026-12-21', '2026-12-31'] },
  { label: '整个 12 月', value: ['2026-12-01', '2026-12-31'] },
];

function DateRangePickerBasic() {
  const [range, setRange] = useState<DateRange | null>(['2026-12-18', '2026-12-25']);
  return <div className="doc-example-stack">
    <FormField label="统计周期">
      <DateRangePicker value={range} onValueChange={setRange} />
    </FormField>
    <p className="doc-example-note">已选区间：{range ? `${range[0]} 至 ${range[1]}` : '未选择'}</p>
  </div>;
}

function DateRangePickerPresets() {
  const [range, setRange] = useState<DateRange | null>(['2026-12-17', '2026-12-23']);
  return <FormField label="带快捷预设的周期">
    <DateRangePicker value={range} onValueChange={setRange} presets={rangePresets} />
  </FormField>;
}

function DateRangePickerBounds() {
  const [range, setRange] = useState<DateRange | null>(null);
  return <FormField label="限定 12 月内可选">
    <DateRangePicker surface="filled" value={range} onValueChange={setRange} minDate="2026-12-01" maxDate="2026-12-31" />
  </FormField>;
}

function TimePickerBasic() {
  const [time, setTime] = useState<string | null>('09:30');
  return <div className="doc-example-stack">
    <FormField label="每日构建时间">
      <TimePicker value={time} onValueChange={setTime} />
    </FormField>
    <p className="doc-example-note">当前时间：{time ?? '未选择'}</p>
  </div>;
}

function TimePickerSeconds() {
  const [time, setTime] = useState<string | null>('14:15:30');
  return <FormField label="精确到秒（步长 5 分钟 / 15 秒）">
    <TimePicker value={time} onValueChange={setTime} showSeconds minuteStep={5} secondStep={15} />
  </FormField>;
}

function TimePickerStates() {
  return <div className="doc-example-stack">
    <FormField label="填充表面（15 分钟步进）">
      <TimePicker surface="filled" minuteStep={15} defaultValue="10:00" />
    </FormField>
    <FormField label="禁用状态">
      <TimePicker disabled defaultValue="18:00" />
    </FormField>
  </div>;
}

export const dateTimeExamples: Record<string, readonly PilotExample[]> = {
  calendar: [
    {
      id: 'basic',
      title: '基础日历与月/年/十年切换',
      titleEn: 'Basic calendar with view switching',
      description: '点击头部年月可在月视图、12 月年视图与十年视图间无缝切换，支持键盘网格导航。',
      descriptionEn: 'Click the header to switch across day, month, and decade views with full grid keyboard navigation.',
      code: `<Calendar value={date} onValueChange={setDate} label="发布日历" />`,
      preview: <CalendarBasic />,
    },
    {
      id: 'disabled',
      title: '日期范围与禁用规则',
      titleEn: 'Date bounds and disabled predicate',
      description: '通过 minDate / maxDate 与 disabledDate 灵活屏蔽周末或区间外日期。',
      descriptionEn: 'Combine minDate, maxDate, and disabledDate to disable weekends or out-of-range days.',
      code: `<Calendar value={date} onValueChange={setDate} minDate="2026-12-10" maxDate="2026-12-28" disabledDate={isWeekend} />`,
      preview: <CalendarDisabled />,
    },
    {
      id: 'locale',
      title: '跟随 ConfigProvider 与周日起始',
      titleEn: 'ConfigProvider locale and Sunday start',
      description: '纯原生 Intl 自动按 ConfigProvider 语言切换月份与星期名，支持 weekStartsOn={0}。',
      descriptionEn: 'Native Intl adapts month and weekday names to ConfigProvider locale and supports weekStartsOn={0}.',
      code: `<ConfigProvider locale={enUS}>
  <Calendar value={date} onValueChange={setDate} weekStartsOn={0} />
</ConfigProvider>`,
      preview: <CalendarLocale />,
    },
  ],
  'date-picker': [
    {
      id: 'basic',
      title: '受控单日选择',
      titleEn: 'Controlled single date',
      description: '采用无时区漂移的 ISO 字符串 YYYY-MM-DD，支持一键清空与 FormField 自动关联。',
      descriptionEn: 'Uses timezone-safe ISO YYYY-MM-DD strings with one-click clear and automatic FormField binding.',
      code: `<FormField label="计划发布日">
  <DatePicker value={date} onValueChange={setDate} />
</FormField>`,
      preview: <DatePickerBasic />,
    },
    {
      id: 'formatted',
      title: '自定义展示与日期限制',
      titleEn: 'Custom formatting and bounds',
      description: '通过 formatDate 与 Intl.DateTimeFormat 自定义触发器文案，并约束可选起止日期。',
      descriptionEn: 'Customize trigger text via formatDate and Intl.DateTimeFormat while constraining minDate / maxDate.',
      code: `<DatePicker value={date} onValueChange={setDate} minDate="2026-12-01" maxDate="2026-12-31" formatDate={formatLocal} />`,
      preview: <DatePickerFormatted />,
    },
    {
      id: 'states',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled',
      description: '与其他表单控件共享 outline / filled 表面与禁用状态。',
      descriptionEn: 'Shares outline / filled surfaces and disabled states with other field controls.',
      code: `<DatePicker surface="filled" defaultValue="2026-12-25" />
<DatePicker disabled defaultValue="2026-12-23" />`,
      preview: <DatePickerStates />,
    },
    {
      id: 'manual-input',
      title: '手输解析与只读模式',
      titleEn: 'Manual keyboard input and read-only mode',
      description: '开启 allowInput 允许直接键入 YYYY-MM-DD、YYYY/M/D、YYYY.M.D 或 YYYYMMDD，按 Enter / 失焦校验并在非法或越界时安全回退。',
      descriptionEn: 'Enable allowInput to type YYYY-MM-DD, YYYY/M/D, YYYY.M.D, or YYYYMMDD directly; commits on Enter or blur and reverts invalid or out-of-range input.',
      code: `<DatePicker allowInput value={date} onValueChange={setDate} minDate="2026-12-01" maxDate="2026-12-31" />
<DatePicker allowInput readOnly value={date} />`,
      preview: <DatePickerManualInput />,
    },
  ],
  'date-range-picker': [
    {
      id: 'basic',
      title: '双月联动区间选择',
      titleEn: 'Dual-month range selection',
      description: '悬停实时预览连续区间带，自动按早到晚排序提交；窄屏自动收敛为单月视图。',
      descriptionEn: 'Shows continuous hover range highlights, sorts endpoints chronologically, and adapts to a single month on narrow screens.',
      code: `<FormField label="统计周期">
  <DateRangePicker value={range} onValueChange={setRange} />
</FormField>`,
      preview: <DateRangePickerBasic />,
    },
    {
      id: 'presets',
      title: '快捷区间预设',
      titleEn: 'Range presets',
      description: '传入 presets 在桌面端左侧、移动端顶部呈现常用快捷时间段。',
      descriptionEn: 'Pass presets to render quick shortcuts beside desktop calendars or wrapped above on mobile.',
      code: `<DateRangePicker value={range} onValueChange={setRange} presets={rangePresets} />`,
      preview: <DateRangePickerPresets />,
    },
    {
      id: 'bounds',
      title: '表面样式与日期边界',
      titleEn: 'Filled surface and date bounds',
      description: '支持 filled 表面与 minDate / maxDate / disabledDate 规则。',
      descriptionEn: 'Supports filled surface alongside minDate, maxDate, and disabledDate rules.',
      code: `<DateRangePicker surface="filled" value={range} onValueChange={setRange} minDate="2026-12-01" maxDate="2026-12-31" />`,
      preview: <DateRangePickerBounds />,
    },
  ],
  'time-picker': [
    {
      id: 'basic',
      title: '基础时分选择',
      titleEn: 'Basic hour and minute picker',
      description: '默认 24 小时制 HH:mm，支持点击、方向键循环步进与「此刻」快捷填充。',
      descriptionEn: 'Defaults to 24-hour HH:mm with click, looping arrow-key stepping, and a quick Now shortcut.',
      code: `<FormField label="每日构建时间">
  <TimePicker value={time} onValueChange={setTime} />
</FormField>`,
      preview: <TimePickerBasic />,
    },
    {
      id: 'seconds',
      title: '显示秒列与步进粒度',
      titleEn: 'Seconds column and step granularity',
      description: '开启 showSeconds 并配置 minuteStep / secondStep 裁剪可选时间粒度。',
      descriptionEn: 'Enable showSeconds and configure minuteStep / secondStep to control selectable granularity.',
      code: `<TimePicker value={time} onValueChange={setTime} showSeconds minuteStep={5} secondStep={15} />`,
      preview: <TimePickerSeconds />,
    },
    {
      id: 'states',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled',
      description: '支持 filled 表面、自定义步进与禁用态。',
      descriptionEn: 'Supports filled surface, custom stepping, and disabled states.',
      code: `<TimePicker surface="filled" minuteStep={15} defaultValue="10:00" />
<TimePicker disabled defaultValue="18:00" />`,
      preview: <TimePickerStates />,
    },
  ],
};
