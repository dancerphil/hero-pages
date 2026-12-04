"""Export every checkpoint model in the manifest to ONNX for the browser. Run from PageGomoku: python -m python.games.gomoku.export_onnx"""
import json
from pathlib import Path

import onnx
import torch

from .models.value_cnn import build_model_from_state_dict

HERE = Path(__file__).parent
OUT_DIR = HERE.parents[5] / "public" / "gomoku"
MANIFEST = json.loads((HERE / "checkpoints" / "manifest.json").read_text())


def export(name, checkpoint):
    state = torch.load(HERE / "checkpoints" / checkpoint, map_location="cpu", weights_only=True)
    model = build_model_from_state_dict(state)
    model.load_state_dict(state)
    model.eval()
    out = OUT_DIR / f"{name}.onnx"
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(
        model,
        torch.zeros(1, 3, 15, 15),
        out,
        input_names=["board"],
        output_names=["value", "policy"],
        opset_version=17,
    )
    onnx.save_model(onnx.load(out), out, save_as_external_data=False)
    out.with_name(out.name + ".data").unlink(missing_ok=True)


for name, spec in MANIFEST.items():
    if "checkpoint" in spec:
        export(name, spec["checkpoint"])
