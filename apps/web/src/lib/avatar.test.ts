import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createAvatarCode, isSafeSvg, renderAvatar } from "./avatar.ts";

void describe("avatar helpers", () => {
  void it("generates deterministic codes and renders valid SVG", () => {
    const codeA = createAvatarCode("user-1");
    const codeB = createAvatarCode("user-1");
    const codeC = createAvatarCode("user-2");

    assert.equal(codeA, codeB);
    assert.notEqual(codeA, codeC);

    const svg = renderAvatar(codeA);
    assert.equal(isSafeSvg(svg), true);
  });

  void it("rejects unsafe or non-SVG markup", () => {
    assert.equal(isSafeSvg(""), false);
    assert.equal(isSafeSvg("<div>hello</div>"), false);
    assert.equal(isSafeSvg("<svg><script>alert(1)</script></svg>"), false);
    assert.equal(isSafeSvg('<svg onload="alert(1)"></svg>'), false);
    assert.equal(
      isSafeSvg('<svg><a href="javascript:alert(1)"></a></svg>'),
      false,
    );
  });
});
