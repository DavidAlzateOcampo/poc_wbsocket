import asyncio
import random
import json
import time

async def execute_mock_kql(agent_name: str, delay: int = None) -> str:
    """
    Simulates a long-running database call across the network.
    
    Args:
        agent_name (str): The name of the agent executing the query (e.g. 'KQL Expert IICS').
        delay (int, optional): The number of seconds to sleep to simulate execution time.
            If None, defaults to a random integer between 20 and 120.
            
    Returns:
        str: A JSON string representing the mocked tabular log data.
    """
    if delay is None:
        delay = random.randint(20, 120)
        
    await asyncio.sleep(delay)
    
    mock_data = {
        "timestamp": time.time(),
        "query_duration_seconds": delay,
        "rows_returned": random.randint(0, 100),
        "source": agent_name,
        "status": "Success",
        "data": [
            {
                "id": str(i), 
                "level": random.choice(["INFO", "WARN", "ERROR"]), 
                "message": f"Simulated log entry {i} from {agent_name}"
            }
            for i in range(1, 6)
        ]
    }
    
    return json.dumps(mock_data, indent=2)
