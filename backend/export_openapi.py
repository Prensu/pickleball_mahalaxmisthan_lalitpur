"""Print the API schema. `make types` turns it into TypeScript types for the frontend."""

import json

from app.main import app

print(json.dumps(app.openapi(), indent=2))
