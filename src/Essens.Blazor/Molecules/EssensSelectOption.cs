namespace Essens.Blazor.Molecules;

public sealed record EssensSelectOption<TValue>(TValue Value, string Label, bool Disabled = false);
