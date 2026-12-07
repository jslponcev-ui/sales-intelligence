let
    Source = Excel.CurrentWorkbook(){[Name="Sales"]}[Content],
    Typed = Table.TransformColumnTypes(Source,{{"sale_id", type text},{"store", type text},{"units", Int64.Type},{"price", Currency.Type},{"unit_cost", Currency.Type}}, "en-US"),
    Safe = Table.RemoveRowsWithErrors(Typed),
    Clean = Table.SelectRows(Safe, each [sale_id] <> null and Text.Trim([sale_id]) <> "" and [store] <> null and Text.Trim([store]) <> "" and [units] <> null and [units] > 0 and [price] <> null and [price] >= 0 and [unit_cost] <> null and [unit_cost] >= 0),
    Unique = Table.Distinct(Table.Buffer(Clean), {"sale_id"}),
    Revenue = Table.AddColumn(Unique, "revenue", each [units] * [price], Currency.Type),
    Cost = Table.AddColumn(Revenue, "cost", each [units] * [unit_cost], Currency.Type),
    Grouped = Table.Group(Cost, {"store"}, {{"units", each List.Sum([units]), Int64.Type},{"revenue", each List.Sum([revenue]), Currency.Type},{"cost", each List.Sum([cost]), Currency.Type}}),
    Profit = Table.AddColumn(Grouped, "gross_profit", each [revenue] - [cost], Currency.Type),
    Margin = Table.AddColumn(Profit, "margin_pct", each if [revenue] = 0 then null else Number.Round([gross_profit]/[revenue]*100, 2), type nullable number)
in
    Margin
