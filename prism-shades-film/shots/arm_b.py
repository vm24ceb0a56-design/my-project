"""Same camera and light as arm_a with the ribbed arm, 520-549."""
from parts import metal
from shots import arm_a


def build(scene):
    arm_a.build(scene, metal.build_ribbed_arm)
