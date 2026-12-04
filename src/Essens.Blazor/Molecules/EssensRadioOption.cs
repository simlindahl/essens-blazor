namespace Essens.Blazor.Molecules;

public sealed record EssensRadioOption<TValue>(TValue Value, string Label, bool Disabled = false);
