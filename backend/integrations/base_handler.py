class BaseIntegrationHandler:
    def parse(self, payload):
        raise NotImplementedError

    def normalize(self, data):
        return {
            "company": data.get("company"),
            "role": data.get("role"),
            "location": data.get("location"),
            "description": data.get("description"),
            "url": data.get("url"),
        }